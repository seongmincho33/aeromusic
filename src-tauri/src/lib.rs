use serde::Serialize;
use std::io::{BufRead, BufReader};
use std::path::PathBuf;
use std::process::{Command, Stdio};
use tauri::{AppHandle, Emitter, Manager};

#[derive(Serialize)]
pub struct ScannedTrack {
    pub path: String,
    pub name: String,
    pub size: u64,
    pub lrc_path: Option<String>,
    pub cover_path: Option<String>,
    pub playlist: Option<String>,
}

#[derive(Serialize, Clone)]
pub struct ToolStatus {
    pub yt_dlp: Option<String>,
    pub ffmpeg: Option<String>,
    pub claude: Option<String>,
}

#[derive(Serialize, Clone)]
pub struct DownloadEvent {
    pub kind: String,
    pub url: String,
    pub message: String,
    pub percent: Option<f32>,
    pub file: Option<String>,
}

#[derive(Serialize, Clone)]
pub struct ClaudeEvent {
    pub kind: String,
    pub message: String,
}

const AUDIO_EXTS: &[&str] = &["mp3", "wav", "ogg", "m4a", "flac", "aac", "opus"];
const IMAGE_EXTS: &[&str] = &["jpg", "jpeg", "png", "webp", "gif", "bmp"];

fn ext_lower(p: &PathBuf) -> Option<String> {
    p.extension()
        .and_then(|e| e.to_str())
        .map(|s| s.to_ascii_lowercase())
}

fn stem_lower(p: &PathBuf) -> Option<String> {
    p.file_stem()
        .and_then(|s| s.to_str())
        .map(|s| s.to_ascii_lowercase())
}

fn music_root(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = if cfg!(debug_assertions) {
        let cwd = std::env::current_dir().map_err(|e| e.to_string())?;
        let project = if cwd.ends_with("src-tauri") {
            cwd.parent().map(PathBuf::from).unwrap_or(cwd)
        } else {
            cwd
        };
        project.join("music")
    } else {
        let base = app
            .path()
            .app_local_data_dir()
            .map_err(|e| e.to_string())?;
        base.join("music")
    };
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir)
}

fn which(cmd: &str) -> Option<String> {
    // macOS GUI apps don't inherit shell rc, so query via login shell.
    let out = Command::new("bash")
        .arg("-lc")
        .arg(format!("command -v {cmd}"))
        .output()
        .ok()?;
    if !out.status.success() {
        return None;
    }
    let path = String::from_utf8_lossy(&out.stdout).trim().to_string();
    if path.is_empty() {
        None
    } else {
        Some(path)
    }
}

fn sanitize_segment(s: &str) -> String {
    s.chars()
        .map(|c| {
            if c == '/' || c == '\\' || c == ':' || c.is_control() {
                '_'
            } else {
                c
            }
        })
        .collect::<String>()
        .trim()
        .to_string()
}

fn parse_percent(line: &str) -> Option<f32> {
    if !line.contains('%') {
        return None;
    }
    for tok in line.split_whitespace() {
        if let Some(num) = tok.strip_suffix('%') {
            if let Ok(v) = num.parse::<f32>() {
                return Some(v);
            }
        }
    }
    None
}

fn parse_destination(line: &str) -> Option<String> {
    // yt-dlp prints either:
    //   [download] Destination: /path/to/file.webm
    //   [ExtractAudio] Destination: /path/to/file.mp3
    let marker = "Destination: ";
    let idx = line.find(marker)?;
    Some(line[idx + marker.len()..].trim().to_string())
}

fn scan_internal(root: &PathBuf) -> Vec<ScannedTrack> {
    let mut audios: Vec<PathBuf> = Vec::new();
    let mut lrcs: Vec<PathBuf> = Vec::new();
    let mut imgs: Vec<PathBuf> = Vec::new();

    let mut stack = vec![root.clone()];
    while let Some(dir) = stack.pop() {
        let entries = match std::fs::read_dir(&dir) {
            Ok(e) => e,
            Err(_) => continue,
        };
        for entry in entries.flatten() {
            let path = entry.path();
            if path.is_dir() {
                stack.push(path);
                continue;
            }
            let ext = match ext_lower(&path) {
                Some(e) => e,
                None => continue,
            };
            if AUDIO_EXTS.contains(&ext.as_str()) {
                audios.push(path);
            } else if ext == "lrc" {
                lrcs.push(path);
            } else if IMAGE_EXTS.contains(&ext.as_str()) {
                imgs.push(path);
            }
        }
    }

    audios
        .into_iter()
        .map(|p| {
            let stem = stem_lower(&p);
            let lrc_path = stem
                .as_ref()
                .and_then(|s| lrcs.iter().find(|l| stem_lower(l).as_deref() == Some(s)))
                .map(|l| l.to_string_lossy().to_string());
            let cover_path = stem
                .as_ref()
                .and_then(|s| imgs.iter().find(|i| stem_lower(i).as_deref() == Some(s)))
                .or_else(|| imgs.first())
                .map(|i| i.to_string_lossy().to_string());
            let size = std::fs::metadata(&p).map(|m| m.len()).unwrap_or(0);
            let playlist = p
                .parent()
                .and_then(|d| {
                    if d == root.as_path() {
                        None
                    } else {
                        d.file_name().and_then(|n| n.to_str()).map(|s| s.to_string())
                    }
                });
            ScannedTrack {
                name: p
                    .file_stem()
                    .and_then(|s| s.to_str())
                    .unwrap_or("unknown")
                    .to_string(),
                path: p.to_string_lossy().to_string(),
                size,
                lrc_path,
                cover_path,
                playlist,
            }
        })
        .collect()
}

#[tauri::command]
fn music_dir(app: AppHandle) -> Result<String, String> {
    Ok(music_root(&app)?.to_string_lossy().to_string())
}

#[tauri::command]
fn ensure_tools() -> ToolStatus {
    ToolStatus {
        yt_dlp: which("yt-dlp"),
        ffmpeg: which("ffmpeg"),
        claude: which("claude"),
    }
}

#[tauri::command]
fn rescan_library(app: AppHandle) -> Result<Vec<ScannedTrack>, String> {
    let folder = music_root(&app)?;
    Ok(scan_internal(&folder))
}

#[tauri::command]
fn scan_music_folder(folder: String) -> Result<Vec<ScannedTrack>, String> {
    let root = PathBuf::from(&folder);
    if !root.is_dir() {
        return Err(format!("not a directory: {folder}"));
    }
    Ok(scan_internal(&root))
}

#[tauri::command]
fn read_text_file(path: String) -> Result<String, String> {
    std::fs::read_to_string(&path).map_err(|e| e.to_string())
}

#[tauri::command]
fn save_lyrics(audio_path: String, text: String) -> Result<Option<String>, String> {
    let audio = PathBuf::from(&audio_path);
    let parent = audio
        .parent()
        .ok_or_else(|| "audio path has no parent".to_string())?;
    let stem = audio
        .file_stem()
        .and_then(|s| s.to_str())
        .ok_or_else(|| "audio path has no stem".to_string())?;
    let lrc_path = parent.join(format!("{stem}.lrc"));

    if text.trim().is_empty() {
        if lrc_path.exists() {
            std::fs::remove_file(&lrc_path).map_err(|e| e.to_string())?;
        }
        return Ok(None);
    }

    std::fs::write(&lrc_path, text).map_err(|e| e.to_string())?;
    Ok(Some(lrc_path.to_string_lossy().to_string()))
}

#[tauri::command]
async fn import_files(
    app: AppHandle,
    paths: Vec<String>,
    playlist: Option<String>,
) -> Result<Vec<String>, String> {
    let root = music_root(&app)?;
    let target_dir = match playlist.as_deref() {
        Some(p) if !p.trim().is_empty() => root.join(sanitize_segment(p)),
        _ => root.clone(),
    };
    std::fs::create_dir_all(&target_dir).map_err(|e| e.to_string())?;
    let root_for_closure = root.clone();

    tauri::async_runtime::spawn_blocking(move || -> Result<Vec<String>, String> {
        let canonical_root = root_for_closure.canonicalize().ok();
        let mut copied = Vec::new();
        for src in paths {
            let src_path = PathBuf::from(&src);
            if !src_path.is_file() {
                continue;
            }
            // Guard 1: source is already inside the managed library — re-importing it
            // would create a numbered duplicate. Skip silently.
            if let (Some(croot), Ok(csrc)) = (&canonical_root, src_path.canonicalize()) {
                if csrc.starts_with(croot) {
                    continue;
                }
            }
            let file_name = match src_path.file_name() {
                Some(n) => n.to_owned(),
                None => continue,
            };
            let mut dst = target_dir.join(&file_name);
            if dst.exists() {
                // Guard 2: same filename + same size at destination — assume identical
                // file already imported, skip rather than duplicate.
                let src_size = std::fs::metadata(&src_path).map(|m| m.len()).ok();
                let dst_size = std::fs::metadata(&dst).map(|m| m.len()).ok();
                if src_size.is_some() && src_size == dst_size {
                    continue;
                }
                // Different size — preserve both via numbered rename.
                let stem = src_path
                    .file_stem()
                    .and_then(|s| s.to_str())
                    .unwrap_or("file")
                    .to_string();
                let ext = src_path
                    .extension()
                    .and_then(|s| s.to_str())
                    .unwrap_or("")
                    .to_string();
                let mut n = 1u32;
                loop {
                    let candidate = if ext.is_empty() {
                        target_dir.join(format!("{stem} ({n})"))
                    } else {
                        target_dir.join(format!("{stem} ({n}).{ext}"))
                    };
                    if !candidate.exists() {
                        dst = candidate;
                        break;
                    }
                    n += 1;
                    if n > 9999 {
                        return Err("too many name collisions".into());
                    }
                }
            }
            std::fs::copy(&src_path, &dst).map_err(|e| e.to_string())?;
            copied.push(dst.to_string_lossy().to_string());
        }
        Ok(copied)
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
async fn download_youtube(
    app: AppHandle,
    url: String,
    playlist: Option<String>,
) -> Result<String, String> {
    let yt_dlp = which("yt-dlp").ok_or_else(|| "yt-dlp not found in PATH".to_string())?;
    let root = music_root(&app)?;
    let target_dir = match playlist.as_deref() {
        Some(p) if !p.trim().is_empty() => root.join(sanitize_segment(p)),
        _ => root.clone(),
    };
    std::fs::create_dir_all(&target_dir).map_err(|e| e.to_string())?;
    let output_template = target_dir.join("%(title)s.%(ext)s");

    let url_clone = url.clone();
    let app_owned = app.clone();

    let handle = tauri::async_runtime::spawn_blocking(move || -> Result<String, String> {
        let mut child = Command::new(&yt_dlp)
            .arg("-x")
            .arg("--audio-format")
            .arg("mp3")
            .arg("--audio-quality")
            .arg("0")
            .arg("--embed-thumbnail")
            .arg("--write-thumbnail")
            .arg("--convert-thumbnails")
            .arg("jpg")
            .arg("--add-metadata")
            .arg("--no-playlist")
            .arg("--newline")
            .arg("-o")
            .arg(output_template.to_string_lossy().to_string())
            .arg(&url_clone)
            .stdout(Stdio::piped())
            .stderr(Stdio::piped())
            .spawn()
            .map_err(|e| format!("spawn yt-dlp: {e}"))?;

        let stdout = child.stdout.take().ok_or("no stdout")?;
        let stderr = child.stderr.take().ok_or("no stderr")?;

        let app_out = app_owned.clone();
        let url_out = url_clone.clone();
        let out_thread = std::thread::spawn(move || -> Option<String> {
            let mut last_dest: Option<String> = None;
            for line in BufReader::new(stdout).lines().flatten() {
                let percent = parse_percent(&line);
                let file = parse_destination(&line);
                if file.is_some() {
                    last_dest = file.clone();
                }
                let _ = app_out.emit(
                    "yt:progress",
                    DownloadEvent {
                        kind: "log".into(),
                        url: url_out.clone(),
                        message: line,
                        percent,
                        file,
                    },
                );
            }
            last_dest
        });

        let app_err = app_owned.clone();
        let url_err = url_clone.clone();
        let err_thread = std::thread::spawn(move || {
            for line in BufReader::new(stderr).lines().flatten() {
                let _ = app_err.emit(
                    "yt:progress",
                    DownloadEvent {
                        kind: "log".into(),
                        url: url_err.clone(),
                        message: line,
                        percent: None,
                        file: None,
                    },
                );
            }
        });

        let status = child.wait().map_err(|e| e.to_string())?;
        let last_dest = out_thread.join().unwrap_or(None);
        let _ = err_thread.join();

        if !status.success() {
            let _ = app_owned.emit(
                "yt:progress",
                DownloadEvent {
                    kind: "error".into(),
                    url: url_clone.clone(),
                    message: format!("yt-dlp exited {:?}", status.code()),
                    percent: None,
                    file: None,
                },
            );
            return Err(format!("yt-dlp exited with code {:?}", status.code()));
        }

        let _ = app_owned.emit(
            "yt:progress",
            DownloadEvent {
                kind: "done".into(),
                url: url_clone,
                message: "completed".into(),
                percent: Some(100.0),
                file: last_dest.clone(),
            },
        );

        Ok(last_dest.unwrap_or_else(|| target_dir.to_string_lossy().to_string()))
    });

    handle.await.map_err(|e| e.to_string())?
}

#[tauri::command]
async fn run_claude(app: AppHandle, prompt: String) -> Result<String, String> {
    let claude = which("claude").ok_or_else(|| "claude not found in PATH".to_string())?;
    let cwd = music_root(&app)?;
    let app_owned = app.clone();

    let handle = tauri::async_runtime::spawn_blocking(move || -> Result<String, String> {
        let mut child = Command::new(&claude)
            .arg("-p")
            .arg("--dangerously-skip-permissions")
            .arg(&prompt)
            .current_dir(&cwd)
            .stdout(Stdio::piped())
            .stderr(Stdio::piped())
            .spawn()
            .map_err(|e| format!("spawn claude: {e}"))?;

        let stdout = child.stdout.take().ok_or("no stdout")?;
        let stderr = child.stderr.take().ok_or("no stderr")?;

        let app_out = app_owned.clone();
        let out_thread = std::thread::spawn(move || -> String {
            let mut full = String::new();
            for line in BufReader::new(stdout).lines().flatten() {
                full.push_str(&line);
                full.push('\n');
                let _ = app_out.emit(
                    "claude:chunk",
                    ClaudeEvent {
                        kind: "chunk".into(),
                        message: line,
                    },
                );
            }
            full
        });

        let app_err = app_owned.clone();
        let err_thread = std::thread::spawn(move || {
            for line in BufReader::new(stderr).lines().flatten() {
                let _ = app_err.emit(
                    "claude:chunk",
                    ClaudeEvent {
                        kind: "log".into(),
                        message: line,
                    },
                );
            }
        });

        let status = child.wait().map_err(|e| e.to_string())?;
        let result = out_thread.join().unwrap_or_default();
        let _ = err_thread.join();

        if !status.success() {
            let _ = app_owned.emit(
                "claude:chunk",
                ClaudeEvent {
                    kind: "error".into(),
                    message: format!("claude exited {:?}", status.code()),
                },
            );
            return Err(format!("claude exited with code {:?}", status.code()));
        }

        let _ = app_owned.emit(
            "claude:chunk",
            ClaudeEvent {
                kind: "done".into(),
                message: String::new(),
            },
        );

        Ok(result)
    });

    handle.await.map_err(|e| e.to_string())?
}

/// Silent variant of `run_claude`: no streaming events, just returns the full
/// stdout buffer. Used for structured JSON queries (e.g. WINGMAN recommender)
/// that should not surface in the PFD copilot log.
#[tauri::command]
async fn query_claude(app: AppHandle, prompt: String) -> Result<String, String> {
    let claude = which("claude").ok_or_else(|| "claude not found in PATH".to_string())?;
    let cwd = music_root(&app)?;

    let handle = tauri::async_runtime::spawn_blocking(move || -> Result<String, String> {
        let output = Command::new(&claude)
            .arg("-p")
            .arg("--dangerously-skip-permissions")
            .arg(&prompt)
            .current_dir(&cwd)
            .stdout(Stdio::piped())
            .stderr(Stdio::piped())
            .output()
            .map_err(|e| format!("spawn claude: {e}"))?;

        if !output.status.success() {
            let stderr = String::from_utf8_lossy(&output.stderr);
            return Err(format!(
                "claude exited {:?}: {}",
                output.status.code(),
                stderr.trim()
            ));
        }
        Ok(String::from_utf8_lossy(&output.stdout).into_owned())
    });

    handle.await.map_err(|e| e.to_string())?
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            scan_music_folder,
            read_text_file,
            save_lyrics,
            ensure_tools,
            music_dir,
            rescan_library,
            import_files,
            download_youtube,
            run_claude,
            query_claude
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

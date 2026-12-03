# Pusthakam Ubuntu test installation

## Current Ubuntu test packages

The Windows checkout stores the Ubuntu 22.04 amd64 builds under `target/ubuntu-handoff/patched-main/`. Both were built from main at `bd60cd546`. The runner passed Debian install, launch, restart and uninstall. The first-run desktop walkthrough and an AppImage launch on Ubuntu are still pending. [GitHub Actions build](https://github.com/melvinvarghese/Pusthakam/actions/runs/47042816186)

- `deb/Pusthakam_0.1.0_amd64.deb` is the installer to try first.
- `appimage/Pusthakam_0.1.0_amd64.AppImage` is the portable build.
- `SHA256SUMS` lists both checksums. From the copied package folder, run `sha256sum -c SHA256SUMS` if you copied both subfolders.

Copy the installer to the college PC using a USB drive. APT can install it from disk when its runtime dependencies are already available. If Ubuntu reports missing dependencies while offline, ask college IT to install them.

## First-run acceptance

1. Install the Debian package and open Pusthakam. Set up a disposable library and add one test title.
2. Quit Pusthakam fully. Disconnect networking, reopen it, sign in as staff, and confirm the title is still there.
3. To check the portable build, use a separate test account or data directory. Run `chmod +x Pusthakam_0.1.0_amd64.AppImage`, then `./Pusthakam_0.1.0_amd64.AppImage`. Confirm it opens to the setup or sign-in screen.

## Install a built package

On a college-managed computer, have IT approve or perform the installation. Copy the `.deb` from the Ubuntu build to the test computer. Open a terminal in the folder containing it and run `sudo apt install ./Pusthakam_0.1.0_amd64.deb` for the x86-64 package. APT installs any missing runtime libraries. Open **Pusthakam** from the application menu and follow the first-run check below.

## Build from source on a separate Ubuntu computer

Use an Ubuntu desktop with internet access and permission to install system packages. The script builds a native Debian package for the architecture and Ubuntu version of that computer. Ubuntu 22.04 is the release baseline. Record the actual version and architecture if you test on a different Ubuntu release.

1. Install [Node.js 22 LTS (22.12 or later)](https://nodejs.org/en/download) and [stable Rust with rustup](https://rustup.rs/) in your user account. Open a new terminal and confirm that `node --version` and `cargo --version` work.
2. Copy `Pusthakam-Ubuntu-source.tar.gz` to the Ubuntu machine. From the folder containing the archive, run:

   ```bash
   tar -xzf Pusthakam-Ubuntu-source.tar.gz
   cd Pusthakam-Ubuntu
   bash tools/release/install-ubuntu.sh
   ```

3. Approve the APT prompts. The script installs the [Linux build prerequisites](https://v2.tauri.app/start/prerequisites/), installs the locked JavaScript dependencies, builds the Debian package, prints its SHA-256, and installs it. The reusable `.deb` is in `src-tauri/target/release/bundle/deb/`.
4. Open **Pusthakam** from the application menu. Create a disposable test library on a fresh account or machine. Add one title, quit Pusthakam fully, reopen it, sign in, and confirm the title persists. If a step fails, keep the first error and the output of `cat /etc/os-release` and `uname -m`.

To remove the test package, run `sudo apt remove pusthakam`. APT leaves the user’s Pusthakam data in the app-data directory.

# Pusthakam Ubuntu test installation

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

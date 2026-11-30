> For the complete documentation index, see [llms.txt](https://docs.cartesi.io/llms.txt)

---
id: installation
title: Installation
resources:
  - url: https://www.docker.com/products/docker-desktop/
    title: Install Docker Desktop
  - url: https://nodejs.org/en/download/
    title: Install Node.js and NPM
  - url: https://learn.microsoft.com/en-us/windows/wsl/install
    title: Install WSL2
  - url: https://ubuntu.com/download/desktop
    title: Install Ubuntu LTS
---

The primary requirements for building on Cartesi are:

- Cartesi CLI: An easy-to-use tool for developing and deploying your dApps.

- Docker Desktop 4.x: The required tool to distribute the Cartesi Rollups framework and its dependencies.

- Node and NPM: A JavaScript runtime needed to install Cartesi CLI and run various scripts. Cartesi CLI 2.0.0-alpha.42 requires **Node.js 24 or later** (its `package.json` declares `"node": ">=24.0.0"`).

- WSL2 and Ubuntu 24.04 LTS **(for Windows users only)**.

  :::note building on windows?
  Avoid running commands in Powershell. Instead, use the latest installed Ubuntu distro for all coding and command execution.
  :::

## Docker Desktop

Docker Desktop is a must-have requirement that comes pre-configured with two necessary plugins for building Cartesi dApps:

- Docker Buildx
- Docker Compose

[Install the latest version of Docker Desktop](https://www.docker.com/products/docker-desktop/) for your operating system.

To install Docker RISC-V support without using Docker Desktop, run the following command:

```shell
docker run --privileged --rm tonistiigi/binfmt:qemu-v10.2.3 --install all
```

## Node and NPM

Cartesi CLI 2.0.0-alpha.42 requires Node.js 24 or later. To download Node and NPM, visit [nodejs.org/en/download](https://nodejs.org/en/download).

After downloading, run the installer and follow the instructions to complete the installation.

Verify the installation by running `node -v`, which will display the version of Node.js that was installed: it must be `v24` or later.

## Cartesi CLI

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

These docs are written for Cartesi CLI **2.0.0-alpha.42**. Install that exact version: `npm install -g @cartesi/cli` without a version installs the `latest` tag, which is the 1.5 CLI.

<Tabs>
  <TabItem value="macOS" label="macOS" default>
  <p>Install Cartesi CLI with NPM:</p>
    <pre><code>
    npm install -g @cartesi/cli@2.0.0-alpha.42
    </code></pre>
  </TabItem>

  <TabItem value="Linux" label="Linux">
  <p>Install Cartesi CLI with NPM:</p>
    <pre><code>
    npm install -g @cartesi/cli@2.0.0-alpha.42
    </code></pre>
  </TabItem>

  <TabItem value="Windows" label="Windows">
    <p>1. Install <a href="https://learn.microsoft.com/en-us/windows/wsl/install">WSL2</a> and Ubuntu from the Microsoft store</p>
    <p>2. Install Cartesi CLI with NPM: </p>
    <pre><code>
    npm install -g @cartesi/cli@2.0.0-alpha.42
    </code></pre>
  </TabItem>
</Tabs>

Check the installed version with `cartesi --version`.

:::note SDK image and emulator version
Cartesi CLI 2.0.0-alpha.42 builds machines with the `cartesi/sdk:0.12.0-alpha.45` image by default, which ships rollups-node v2.0.0-alpha.14, Cartesi Machine emulator 0.22.0 and PRT 3.0.0-alpha.6. Machines built with an earlier CLI release (emulator 0.21) cannot be loaded by this node: rebuild and redeploy them. See [SDK Version](./advanced-configuration.md#sdk-version) to pin the SDK image in `cartesi.toml`.

If a `cartesi-machine` executable is installed on your host, `cartesi build` uses it instead of the one in the SDK image, and it must be version 0.22: with an older or a newer one the build stops with `cartesi-machine 0.23.0 found, but ^0.22.0 is required` (with the version found). Homebrew's `cartesi/tap/cartesi-machine` formula installs emulator 0.23.0 since November 24, 2026, so it triggers this error too. Install a 0.22 emulator instead, or remove `cartesi-machine` from your `PATH` so that the CLI uses the SDK image. With Homebrew, install `cartesi/tap/cartesi-machine-emulator@0.22` and put it first on your `PATH` with `export PATH="$(brew --prefix cartesi-machine-emulator@0.22)/bin:$PATH"`.
:::

Cartesi CLI doctor is a diagnostic tool that declares whether your system is ready and set up for development.

```shell
$ cartesi doctor
✔ Docker Engine 27.5.1
✔ Docker Compose 2.32.4-desktop.1
✔ Docker Buildx 0.20.1
✔ Docker RISC-V support linux/riscv64
✔ Cartesi Machine 0.22.0
✔ Your system is ready.
```

The versions shown depend on your installation.

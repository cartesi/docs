> For the complete documentation index, see [llms.txt](https://docs.cartesi.io/llms.txt)

---
id: Advanced-configuration
title: Advanced configuration
resources:
---

When you build an application with the Cartesi CLI, the CLI needs to know how to set up your Cartesi Machine. Things like how much memory to allocate, what code to run, and what data to include. All of these choices live in a single file at the root of your project called `cartesi.toml`.

If you have worked with configuration files like `docker-compose.yml` or `Cargo.toml`, the idea is the same. You describe what you want, and the CLI takes care of the rest.

The `cartesi.toml` file is written in [TOML](https://toml.io), a minimal and readable configuration format. You do not need to be a TOML expert to use it. If you can read key value pairs, you are good to go.

Here is what the file controls at a high level:

- **SDK version**: Which version of the Cartesi SDK to use when building your machine.
- **Machine settings**: How the machine boots, how much RAM it has, what program it runs, and how it behaves.
- **Drives**: The file systems attached to your machine, including your application code and any additional data.
- **NVRAMs**: Raw byte ranges that the application accesses directly through Linux UIO devices.

`cartesi build`, `cartesi shell` and `cartesi run` read `cartesi.toml` (`cartesi run` reads the `sdk` key and the `[withdrawal]` and `[prt]` tables, and rejects invalid keys); other commands, such as `cartesi hash`, `cartesi send` and `cartesi deposit`, read only the `sdk` key. By default, the CLI looks for a `cartesi.toml` in the project root, unless you point it to a different path using the `-c` or `--config` flag with a relative path to the configuration file. If no config file is found, the CLI applies sensible defaults, most of which are covered in the sections below. The default Cartesi templates do not include a `cartesi.toml` in the project root hence you manually create a configuration file when you have an explicit need for it.

## Getting Started with Minimal Configuration

You do not need to fill out every field to get started. In fact, the simplest `cartesi.toml` file can be completely empty, or even absent altogether. The CLI will apply defaults for everything.

Here is what the defaults look like behind the scenes:

```toml
sdk = "cartesi/sdk:<version>"

[machine]
ram_length = "128Mi"
use_docker_env = true
use_docker_workdir = true

[drives.root]
builder = "docker"
dockerfile = "Dockerfile"
format = "ext2"
```

This means that by default, the CLI will:

1. Use the default SDK version of your CLI release (for example, `cartesi/sdk:0.12.0-alpha.45` for Cartesi CLI 2.0.0-alpha.42, which ships rollups-node v2.0.0-alpha.14 and Cartesi Machine emulator 0.22.0).
2. Give your machine 128 megabytes of RAM.
3. Build your root drive from a `Dockerfile` in your project directory.
4. Pull environment variables and the working directory from that Docker image.
5. Enable rollup mode so your app can process inputs from the blockchain.

If those defaults work for you, all you need is a `Dockerfile` and you are ready to build. As your project grows, you can override any of these values by adding them to your `cartesi.toml`.

## SDK Version

```toml
sdk = "cartesi/sdk:<version>"
```

The `sdk` field tells the CLI which version of the Cartesi SDK image to use when building your machine. This is a docker image containing the Linux kernel, the RISC‑V toolchain, Cartesi Node and everything else needed to assemble your Cartesi Machine.

Think of it as pinning a version of your build environment. If you are working on a team, setting this explicitly ensures everyone builds with the same SDK, avoiding the classic "it works on my machine" problem. Each SDK is tied to a Cartesi CLI version, hence it's important you have a compatible CLI installed for the sdk version you specify. When you omit the SDK field the CLI uses its own built in default version.

The SDK image also decides which Cartesi Machine emulator builds your machine, and a node can only load machines built with its own emulator line. These docs target rollups-node v2.0.0-alpha.14 (emulator 0.22.0), which is what the default SDK of Cartesi CLI 2.0.0-alpha.42 builds for. To keep the build reproducible when the CLI is upgraded, pin it:

```toml
sdk = "cartesi/sdk:0.12.0-alpha.45"
```

**When to change this:** When there's a new SDK version and you want to adopt it, or when you need to stay on a specific version for compatibility.

## Machine Configuration

The `[machine]` section controls how your Cartesi Machine is set up and how it behaves at runtime. This is where you configure the virtual computer that runs your application.

```toml
[machine]
```

### Entrypoint

```toml
entrypoint = "rollup-init /usr/local/bin/python3 /opt/cartesi/dapp/dapp.py"
```

The `entrypoint` tells the machine which program to run when it starts up. This is the path to your application binary inside the machine's file system.

If you are building your root drive from a Docker image (which is the default), you may not need to set this at all. The CLI can pick up the entrypoint from your Dockerfile's `ENTRYPOINT` and `CMD` instructions. You would set this explicitly when you want to override whatever the Docker image defines, or when your setup does not use Docker.

The `entrypoint` replaces the image's `ENTRYPOINT` and `CMD`. An application that talks to the rollup HTTP server (`ROLLUP_HTTP_SERVER_URL`), as the C++, Go, Python and Rust templates do, must be started through `rollup-init`, which starts the server and then runs your program, as the templates' Dockerfiles do with `ENTRYPOINT ["rollup-init"]`. Without it, the server is not running and the build fails when the application calls `/finish`.

### Boot Arguments

```toml
boot_args = ["no4lvl", "quiet", "earlycon=sbi", "console=hvc0", "rootfstype=ext2", "root=/dev/pmem0", "rw", "init=/usr/sbin/cartesi-init"]
```

These are Linux kernel boot arguments passed to the machine when it starts. They control low level behavior like which console to use, what file system type the root drive is, and where to find the init process. The CLI appends them to the default kernel command line of the machine; it does not replace it.

For most applications, you will never need to touch this. The defaults work well for typical setups. This field exists for advanced use cases where you need fine grained control over the kernel's boot process, such as changing the root file system type or adjusting console output behavior.

Each argument is a string in the array. The order does not matter to the kernel, but keeping them organized helps readability.

### Memory Settings

```toml
ram_length = "128Mi"
ram_image = "/usr/share/cartesi-machine/images/linux.bin"
```

**`ram_length`** sets how much RAM your Cartesi Machine has. The default is `128Mi` (128 mebibytes). You can use human readable sizes like `"64Mi"`, `"256Mi"`, or `"1Gi"`.

Exact RAM requirements are unique for each application. A lightweight app that processes small inputs might be fine with 64Mi. A machine learning model or an application that handles large data structures might need 256Mi or more. It's important to stress test your application during development and testing to figure out an optimal RAM configuration for your application.

**`ram_image`** specifies the path to the Linux kernel binary used inside the machine. This path points to a location inside the SDK image, not on your local file system. You almost never need to change this unless you are working with a custom kernel.

### Execution Limits

```toml
max_mcycle = 10000000000
```

The `max_mcycle` field sets the maximum machine cycle of the run that `cartesi build` performs to boot the machine until it waits for its first input (the manual `rx-accepted` yield). Once the machine reaches this limit, it stops, and the build stores the machine in that state. Such a machine cannot process inputs, so combine `max_mcycle` with `assert_rolling_template = true` to make the build fail instead. The limit is not stored in the machine and does not bound the processing of inputs, which the node limits with its own execution parameters.

When `max_mcycle` is omitted, the CLI sets no limit. The value must be an integer of at most `9007199254740991` (2^53 - 1): the CLI rejects larger TOML integers with `integer value cannot be represented losslessly`.

### Rollup Behavior

```toml
assert_rolling_template = true
```

**`assert_rolling_template`** is related to rolling template assertions. When set to `true`, the build fails if the machine is not compatible with Rolling Cartesi Machine templates, that is, if it does not stop at a manual `rx-accepted` yield, the point where a rollups application waits for its first input. Use it to catch, at build time, an application that would not be able to process inputs.

### Docker Integration

```toml
use_docker_env = true
use_docker_workdir = true
user = "dapp"
```

These fields control how the CLI uses information from your Docker image when building the machine.

**`use_docker_env`** (default: `true`) tells the CLI to inject the environment variables defined in your Docker image (via `ENV` instructions) into the Cartesi Machine. This means if your Dockerfile sets `ENV APP_MODE=production`, that variable will be available to your application inside the machine.

**`use_docker_workdir`** (default: `true`) tells the CLI to use the `WORKDIR` from your Docker image as the working directory inside the machine. This keeps your Docker and Cartesi environments consistent.

**`user`** sets the user that your application runs as inside the machine. The default value `"dapp"` is a non root user, which is a good security practice. You can change this if your application needs to run as a different user.

### Final Hash

`cartesi build` always stores the machine together with its final hash. This hash uniquely identifies the exact state of your Cartesi Machine, including all its drives, memory, and configuration.

This is important for on chain verification. The hash is what gets registered on the blockchain as the application's template hash, and it allows anyone to verify that the machine running off chain is exactly the same one that was agreed upon. When you deploy, `cartesi-rollups-cli deploy application` reads the template hash from the stored machine, and by default the node refuses to run a machine whose hash does not match the registered one. This applies to every deployment, whether on a local devnet, a testnet or mainnet.

There is no `final_hash` option to set: it was removed in Cartesi CLI 2.0.0-alpha.16, and since 2.0.0-alpha.41 `cartesi build` fails on unknown keys such as `final_hash`. Remove it from older `cartesi.toml` files.

## Drives

Drives are the file systems attached to your Cartesi Machine. Since the machine is a virtual computer, drives are its hard disks. Every machine has at least one drive (the root drive), and it can have up to 8 drives in total, the root drive included.

Each drive has a name and is defined under `[drives.<name>]`. The name is used as an identifier and, by default, determines where the drive is mounted inside the machine at `/mnt/<name>`.

The key decision for each drive is its **builder**, which tells the CLI how to create the drive image. There are five builder types:

| Builder     | What it does                            |
| ----------- | --------------------------------------- |
| `docker`    | Builds the drive from a Dockerfile      |
| `empty`     | Creates a blank drive of a given size   |
| `directory` | Packages a local directory into a drive |
| `tar`       | Creates a drive from a tar archive      |
| `none`      | Uses an existing drive image file as is |

Let's walk through each one.

### The Root Drive

```toml
[drives.root]
builder = "docker"
dockerfile = "Dockerfile"
format = "ext2"
extra_size = "100Mb"
```

The root drive is special. It is the main file system of your Cartesi Machine, the one that contains your operating system, libraries, and application code. It is always named `root`, and if you do not define it in your `cartesi.toml`, the CLI creates one automatically using the Docker builder.

### Docker Builder

```toml
[drives.root]
builder = "docker"
dockerfile = "Dockerfile"
target = "docker-multi-stage-target"
format = "ext2"
extra_size = "100Mb"
```

The Docker builder is the most common and the default for the root drive. It builds a drive image from a Dockerfile, which means you can use all the Docker features you already know: multi stage builds, package managers, `COPY` instructions, and so on.

**`dockerfile`** is the path to your Dockerfile, relative to your project root. Defaults to `"Dockerfile"`.

**`target`** lets you specify a build target in a multi stage Dockerfile. If your Dockerfile has multiple stages (`FROM ... AS builder`, `FROM ... AS runtime`), you can tell the CLI which stage to use for the drive. If you leave this out, the CLI uses the last stage.

**`format`** sets the file system format for the drive image. You have two choices:

- `"ext2"` (default): A standard read/write Linux file system. Use this when your application needs to write to the drive at runtime.
- `"sqfs"` (SquashFS): A compressed, read only file system. Use this when your drive contains static data that will not change. It produces smaller images.

**`extra_size`** adds extra free space to the drive beyond what your files actually need. The value is a string like `"100Mb"` or `"50Mi"`. This is useful when your application creates temporary files or writes logs at runtime and needs room to do so.

### Empty Builder

```toml
[drives.data]
builder = "empty"
size = "100Mb"
mount = "/var/lib/app"
```

The empty builder creates a blank drive with no files on it. This is useful when your application needs a writable space to store data at runtime, like a database, cache, or scratch space.

**`size`** is required and sets the total size of the drive. You can specify it as a string like `"100Mb"` or as a number in bytes.

**`mount`** sets where the drive appears inside the machine's file system. If you omit it, the drive is mounted at `/mnt/<name>`, where `<name>` is whatever you called the drive in your configuration. In this example, the drive would be available at `/var/lib/app`.

### Directory Builder

```toml
[drives.data]
builder = "directory"
directory = "./data"
extra_size = "100Mb"
format = "ext2"
mount = "/var/lib/app_two"
```

The directory builder takes a folder from your local machine and packages it into a drive image. This is a straightforward way to include data files, configuration, or any other content without going through Docker.

**`directory`** is required and points to the local folder you want to package. The path is relative to your project root.

**`extra_size`** adds breathing room beyond the actual size of the directory's contents. Optional, defaults to zero. With the `ext2` format, a drive built with no extra space can fail with `xgenext2fs: too few blocks`; set a small `extra_size` in that case.

**`format`** works the same as with the Docker builder: `"ext2"` for read/write, `"sqfs"` for read only compressed.

**`mount`** sets the mount point inside the machine. Optional, defaults to `/mnt/<name>`.

### Tar Builder

```toml
[drives.data]
builder = "tar"
filename = "build/files.tar"
extra_size = "100Mb"
mount = "/var/lib/app_three"
```

The tar builder creates a drive from a tar archive. This is handy when your build process already produces a `.tar` file, or when you want to bundle files from a CI pipeline into a drive without needing Docker or a directory on disk.

**`filename`** is required and points to the `.tar` file, relative to your project root.

**`extra_size`** adds extra space on top of the archive contents.

**`mount`** sets the mount point inside the machine. Optional, defaults to `/mnt/<name>`.

### Pre built Drive (None Builder)

```toml
[drives.doom]
builder = "none"
filename = "./games/doom.sqfs"
mount = "/usr/local/games/doom"
```

The none builder skips building entirely. It takes an existing drive image file and attaches it to the machine as is. This is useful when you have a pre built file system image, perhaps from another tool, a third party, or a previous build. Note that `doom` is a placeholder for a sample directory name, in your case all instances would be replaced with an appropriate name.

**`filename`** is required and points to the existing image file. The file extension determines the format: `.ext2` for ext2 and `.sqfs` for SquashFS.

**`mount`** sets the mount point inside the machine. Optional, defaults to `/mnt/<name>`.

This builder is great for including large, static assets that you do not want to rebuild every time. In the example above, a pre built SquashFS image containing game data is mounted at a specific path.

### Common Drive Options

A few options are shared across all builder types:

**`builder`** is required and determines how the drive is assembled. The available values are `"docker"`, `"directory"`, `"tar"`, `"none"`, and `"empty"`. Each builder is covered in its own section above.

**`mount`** controls where the drive is mounted inside the machine. It defaults to `/mnt/<name>`. You can set it to any absolute path. For example, `mount = "/var/lib/app"` makes the drive accessible at that path inside the machine.

**`shared`** when set to `true`, writes the changes the guest makes to the drive back to the drive's image file on the host, so they persist after the machine stops. When `false`, guest writes stay in the machine and the image file is left unchanged. Defaults to `false`.

**`user`** sets the Linux user that owns the files inside the drive. This matters when your application runs as a non-root user and needs read or write access to the drive's contents. Defaults to the user defined in the Docker image, or root if unset.

**`format`** determines the file system type. Choose `"ext2"` when your application needs to read and write to the drive, or `"sqfs"` for a compressed read only image. Not all builders support this option (the empty builder uses `"ext2"` or `"raw"`, and it's completely absent in the none builder).

**`extra_size`** adds free space beyond the actual content size. Useful for drives when you intend to convert to an ext2 format, it takes the actual size of the existing directory contents then adds the specified `extra_size` to it, allowing for future additions. Specified as a string like `"100Mb"` or `"50Mi"`.

## NVRAM Configuration

An NVRAM is a raw range of bytes that the guest application accesses through a Linux UIO device such as `/dev/uio0`. It has no file system and no mount point. This makes NVRAM suitable for applications that need direct, memory-mapped access without a page cache between the guest and the emulator.

Define each NVRAM under `[nvrams.<label>]`. The label identifies the NVRAM in the machine configuration:

```toml
[nvrams.input]
size = "4Ki"
```

NVRAM support requires Cartesi Machine `0.21.0` or later. The default SDK of Cartesi CLI 2.0.0-alpha.42, `cartesi/sdk:0.12.0-alpha.45`, ships emulator `0.22.0`; the emulator `0.20.0` of older SDKs has no `--nvram` option.

### Create a zero-filled NVRAM

Use `size` to create a new NVRAM whose bytes initially contain zeros:

```toml
[nvrams.input]
size = "4Ki"
```

The size must be positive and divisible by 4 KiB. You can provide it as a byte count or as a string such as `"4Ki"`, `"8KiB"`, or `"1Mi"`.

The CLI does not create an image file for a zero-filled NVRAM unless `shared` is enabled. Cartesi Machine allocates and initializes the byte range when it starts.

### Initialize an NVRAM from a file

Use `filename` when the NVRAM should begin with data from an existing raw image:

```toml
[nvrams.seed]
filename = "./data/seed.raw"
```

The file size defines the NVRAM size and must be divisible by 4 KiB. The CLI copies the source file into the build output as `.cartesi/seed.raw`; the original file is not modified.

You can also set `size` to validate the expected file size:

```toml
[nvrams.seed]
filename = "./data/seed.raw"
size = "8Ki"
```

When both fields are present, `size` must match the source file exactly.

### Persist guest writes

Set `shared = true` when writes from the guest must be stored in the NVRAM's image file:

```toml
[nvrams.output]
size = "4Ki"
shared = true
user = "dapp"
```

The CLI creates `.cartesi/output.raw` during the build. Guest writes are applied directly to that file while the machine runs. A later `cartesi build` recreates the file, so copy any required output before rebuilding.

The optional `user` field makes the selected guest user the owner of the NVRAM's `/dev/uioN` device, which is owned by `root` otherwise. Set it when the application runs without root privileges and needs to write to the device.

### NVRAM rules

The following rules apply to every NVRAM configuration:

- Define at least one of `size` or `filename`.
- Use a positive size divisible by 4 KiB.
- Configure no more than eight NVRAMs.
- Do not reuse a label from `[drives.<label>]`. Drives and NVRAMs share the same machine alias namespace.
- Use a label of at most 31 characters made of lowercase letters, digits and hyphens, starting with a letter (no underscores). The emulator reserves the labels `nvramN` and `flashdriveN`.
- NVRAMs are exposed as `/dev/uio0` through `/dev/uio7` in configuration order.
- Access their contents with memory-mapped I/O (`mmap` the `/dev/uioN` device). They are not mounted as filesystems, and plain `read()` or `write()` calls on the device fail.

An NVRAM can also be the emergency-withdrawal accounts drive: set `accounts_drive = true` (and optionally `accounts_drive_size`) under `[nvrams.<label>]`, and `cartesi build` prints the derived withdrawal configuration with the device as `/dev/uioN`. See [Testing emergency withdrawal locally](./emergency-withdrawal/local-testing.md#configure-the-accounts-drive).

## Putting It All Together: A Complete Example

Here is a realistic `cartesi.toml` for a Python application that processes uploaded documents. It has a root drive built from a Dockerfile, an empty drive for temporary storage, a pre built drive containing reference data, and a shared NVRAM for raw output.

```toml
# Pin the SDK version for reproducible builds
# (0.12.0-alpha.45 ships rollups-node v2.0.0-alpha.14 and emulator 0.22.0)
sdk = "cartesi/sdk:0.12.0-alpha.45"

[machine]
# Run the Python application when the machine starts, through rollup-init,
# which starts the rollup HTTP server first. The Dockerfile copies the code
# into the root drive, at /opt/cartesi/dapp as in the Python template.
entrypoint = "rollup-init /usr/local/bin/python3 /opt/cartesi/dapp/dapp.py"

# Give the machine 256 megabytes of RAM for document processing
ram_length = "256Mi"

# Pull environment variables and working directory from the Docker image
use_docker_env = true
use_docker_workdir = true

# Run as the default non root user
user = "dapp"

# The root drive contains the OS, Python runtime, and application code
[drives.root]
builder = "docker"
dockerfile = "Dockerfile"
format = "ext2"
extra_size = "50Mb"

# An empty writable drive for temporary file processing
[drives.scratch]
builder = "empty"
size = "200Mb"
mount = "/tmp/processing"

# Pre built reference data that does not change between deployments
[drives.reference]
builder = "none"
filename = "./data/reference-corpus.sqfs"
mount = "/opt/data/reference"

# Raw output written directly through a UIO device
[nvrams.output]
size = "4Ki"
shared = true
user = "dapp"
```

In this setup:

The root drive is built from a Dockerfile that installs Python and copies in the application code. The `extra_size` gives it 50 megabytes of headroom for any files the OS or Python runtime might create.

The scratch drive is a 200 megabyte blank space where the application can write temporary files during document processing. Since it is empty, it starts fresh every time the machine boots.

The reference drive contains a pre built SquashFS image with static reference data. Because this data does not change, using SquashFS keeps the image small and read only.

The output NVRAM is exposed to the guest as a UIO device. Because it is shared, guest writes are stored in `.cartesi/output.raw` for the host to read after execution.

## Quick Reference

| Field                   | Section      | Type             | Default                         | Description                                                     |
| ----------------------- | ------------ | ---------------- | ------------------------------- | --------------------------------------------------------------- |
| `sdk`                   | Top level    | String           | Default SDK of the CLI release  | SDK image and version used for building                         |
| `entrypoint`            | `[machine]`  | String           | From Docker image               | Path to the application binary                                  |
| `boot_args`             | `[machine]`  | String array     | CLI defaults                    | Linux kernel boot arguments                                     |
| `ram_length`            | `[machine]`  | String           | `"128Mi"`                       | Amount of RAM for the machine                                   |
| `ram_image`             | `[machine]`  | String           | SDK default                     | Path to the Linux kernel binary                                 |
| `max_mcycle`            | `[machine]`  | Number           | No limit                        | Maximum machine cycle of the boot run of `cartesi build`        |
| `assert_rolling_template` | `[machine]` | Boolean        | —                               | Fail the build if the machine is not a rolling template         |
| `use_docker_env`        | `[machine]`  | Boolean          | `true`                          | Inject Docker ENV into the machine                              |
| `use_docker_workdir`    | `[machine]`  | Boolean          | `true`                          | Use Docker WORKDIR in the machine                               |
| `user`                  | `[machine]`  | String           | `"dapp"`                        | User to run the application as                                  |
| `builder`               | `[drives.*]` | String           | `"docker"`                      | How to create the drive: docker, empty, directory, tar, or none |
| `dockerfile`            | `[drives.*]` | String           | `"Dockerfile"`                  | Path to Dockerfile (docker builder)                             |
| `target`                | `[drives.*]` | String           | Last stage                      | Docker multi stage build target                                 |
| `format`                | `[drives.*]` | String           | `"ext2"`                        | File system format: ext2 or sqfs (raw for the empty builder)    |
| `extra_size`            | `[drives.*]` | String           | `0`                             | Extra free space added to the drive                             |
| `size`                  | `[drives.*]` | String or Number | —                               | Total drive size (empty builder only)                           |
| `directory`             | `[drives.*]` | String           | —                               | Local directory to package (directory builder)                  |
| `filename`              | `[drives.*]` | String           | —                               | Path to tar or existing image file                              |
| `mount`                 | `[drives.*]` | String           | `/mnt/<name>`                   | Where the drive is mounted in the machine                       |
| `shared`                | `[drives.*]` | Boolean          | `false`                         | Write guest changes back to the drive's image file              |
| `user`                  | `[drives.*]` | String           | Docker image user               | Owner of the files inside the drive                             |
| `accounts_drive`        | `[drives.*]` | Boolean          | `false`                         | Mark the drive as the emergency-withdrawal accounts drive       |
| `accounts_drive_size`   | `[drives.*]` | String or Number | Whole drive                     | Size of the account tree inside the accounts drive              |
| `size`                  | `[nvrams.*]` | String or Number | Required without `filename`     | Positive byte length divisible by 4 KiB                         |
| `filename`              | `[nvrams.*]` | String           | Required without `size`         | Existing raw image used to initialize the NVRAM                 |
| `shared`                | `[nvrams.*]` | Boolean          | `false`                         | Store guest writes in the built NVRAM image                     |
| `user`                  | `[nvrams.*]` | String           | `root`                          | Owner of the NVRAM's `/dev/uioN` device in the guest            |

The CLI also accepts keys that this page does not cover: `env` and `env_file` in `[machine]`; `build_args`, `context`, `image` and `tags` for the docker builder; `format = "raw"` for the empty builder; and the `[withdrawal]` and `[prt]` tables. For `accounts_drive`, `accounts_drive_size`, `mount = false` and `[withdrawal]`, see [Testing emergency withdrawal locally](./emergency-withdrawal/local-testing.md#configure-the-accounts-drive).

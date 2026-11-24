> For the complete documentation index, see [llms.txt](https://docs.cartesi.io/llms.txt)

---
id: application-factory
title: ApplicationFactory
resources:
  - url: https://github.com/cartesi/rollups-contracts/tree/v3.0.0-alpha.10/src/dapp/ApplicationFactory.sol
    title: Application Factory contract
  - url: https://github.com/cartesi/rollups-contracts/tree/v3.0.0-alpha.10/src/dapp/IApplicationFactory.sol
    title: IApplicationFactory interface
  - url: https://github.com/cartesi/rollups-contracts/tree/v3.0.0-alpha.10/src/dapp/SelfHostedApplicationFactory.sol
    title: Self-hosted Application Factory contract
---

The **ApplicationFactory** contract is a tool for reliably deploying new instances of the [`Application`](../contracts/application.md) contract with or without a specified salt value for address derivation.

Additionally, it provides a function to calculate the address of a potential new `Application` contract based on input parameters.

This contract ensures efficient and secure deployment of `Application` contracts within the Cartesi Rollups framework.

Every application deployed by a given factory uses the same refund output builder, set when the factory is deployed. See also the [`SelfHostedApplicationFactory`](./self-hosted-application-factory.md), which deploys an application together with its `Authority`.

## Functions

### `constructor()`

```solidity
constructor(IRefundOutputBuilder refundOutputBuilder)
```

Creates an `ApplicationFactory` contract.

**Parameters**

| Name | Type | Description |
|------|------|-------------|
| `refundOutputBuilder` | `IRefundOutputBuilder` | The refund output builder passed to every application this factory deploys (see [`getRefundOutputBuilder()`](./application.md#getrefundoutputbuilder)) |

### `newApplication()`

```solidity
function newApplication(
    IOutputsMerkleRootValidator outputsMerkleRootValidator,
    address appOwner,
    bytes32 templateHash,
    IInputBox inputBox,
    WithdrawalConfig calldata withdrawalConfig
) external override returns (IApplication appContract)
```

Deploys a new Application contract without a salt value for address derivation.

*On success, emits an `ApplicationCreated` event. Reverts if the application owner address is zero, or with `InvalidWithdrawalConfig` if the withdrawal configuration is invalid.*

**Parameters**

| Name | Type | Description |
|------|------|-------------|
| `outputsMerkleRootValidator` | `IOutputsMerkleRootValidator` | The initial outputs Merkle root validator contract |
| `appOwner` | `address` | Address of the owner of the application |
| `templateHash` | `bytes32` | Hash of the template for the application |
| `inputBox` | `IInputBox` | The input box contract the application reads inputs from |
| `withdrawalConfig` | `WithdrawalConfig` | The withdrawal configuration (see [WithdrawalConfig](./withdrawal/withdrawal-config.md)). Pass a zero-valued config to deploy without emergency withdrawal |

**Return Values**

| Name | Type | Description |
|------|------|-------------|
| `appContract` | `IApplication` | The deployed Application contract |

### `newApplication()` (with salt)

```solidity
function newApplication(
    IOutputsMerkleRootValidator outputsMerkleRootValidator,
    address appOwner,
    bytes32 templateHash,
    IInputBox inputBox,
    WithdrawalConfig calldata withdrawalConfig,
    bytes32 salt
) external override returns (IApplication appContract)
```

Deploys a new `Application` contract with a specified salt value for address derivation.

*On success, emits an `ApplicationCreated` event. Reverts if the application owner address is zero, or with `InvalidWithdrawalConfig` if the withdrawal configuration is invalid.*

**Parameters**

| Name | Type | Description |
|------|------|-------------|
| `outputsMerkleRootValidator` | `IOutputsMerkleRootValidator` | The initial outputs Merkle root validator contract |
| `appOwner` | `address` | Address of the owner of the application |
| `templateHash` | `bytes32` | Hash of the template for the application |
| `inputBox` | `IInputBox` | The input box contract the application reads inputs from |
| `withdrawalConfig` | `WithdrawalConfig` | The withdrawal configuration (see [WithdrawalConfig](./withdrawal/withdrawal-config.md)). Pass a zero-valued config to deploy without emergency withdrawal |
| `salt` | `bytes32` | Salt value for address derivation |

**Return Values**

| Name | Type | Description |
|------|------|-------------|
| `appContract` | `IApplication` | The deployed Application contract |

### `calculateApplicationAddress()`

```solidity
function calculateApplicationAddress(
    IOutputsMerkleRootValidator outputsMerkleRootValidator,
    address appOwner,
    bytes32 templateHash,
    IInputBox inputBox,
    WithdrawalConfig calldata withdrawalConfig,
    bytes32 salt
) external view override returns (address)
```

Calculates the address of a potential new Application contract based on input parameters. The address also depends on the factory's refund output builder.

*Only the `newApplication` function with the `salt` parameter deploys an application deterministically.*

**Parameters**

| Name | Type | Description |
|------|------|-------------|
| `outputsMerkleRootValidator` | `IOutputsMerkleRootValidator` | The initial outputs Merkle root validator contract |
| `appOwner` | `address` | Address of the owner of the application |
| `templateHash` | `bytes32` | Hash of the template for the application |
| `inputBox` | `IInputBox` | The input box contract the application reads inputs from |
| `withdrawalConfig` | `WithdrawalConfig` | The withdrawal configuration (see [WithdrawalConfig](./withdrawal/withdrawal-config.md)). Pass a zero-valued config to deploy without emergency withdrawal |
| `salt` | `bytes32` | Salt value for address derivation |

**Return Values**

| Name | Type | Description |
|------|------|-------------|
| `[0]` | `address` | Address of the potential new Application contract |

### `version()`

```solidity
function version() external pure returns (uint64 major, uint64 minor, uint64 patch, string memory preRelease, string memory buildMetadata)
```

Get the version of the contracts project, for example `(3, 0, 0, "alpha.10", "")`.

## Events

### `ApplicationCreated()`

```solidity
event ApplicationCreated(
    IOutputsMerkleRootValidator indexed outputsMerkleRootValidator,
    address appOwner,
    bytes32 templateHash,
    IInputBox inputBox,
    WithdrawalConfig withdrawalConfig,
    IApplication appContract
)
```

A new Application contract was deployed. `outputsMerkleRootValidator` is an indexed topic.

**Parameters**

| Name | Type | Description |
|------|------|-------------|
| `outputsMerkleRootValidator` | `IOutputsMerkleRootValidator` | The outputs Merkle root validator contract |
| `appOwner` | `address` | The owner of the application |
| `templateHash` | `bytes32` | The template hash |
| `inputBox` | `IInputBox` | The input box contract |
| `withdrawalConfig` | `WithdrawalConfig` | The withdrawal configuration (see [WithdrawalConfig](./withdrawal/withdrawal-config.md)); all zero when the application was deployed without emergency withdrawal |
| `appContract` | `IApplication` | The deployed Application contract |

## Errors

### `InvalidWithdrawalConfig()`

```solidity
error InvalidWithdrawalConfig(WithdrawalConfig withdrawalConfig)
```

Raised at deployment when the provided [`WithdrawalConfig`](./withdrawal/withdrawal-config.md) is invalid, meaning its accounts-drive layout does not fit inside the machine memory (see [`LibWithdrawalConfig.isValid`](./withdrawal/withdrawal-config.md#validation)). Checking the config in the factory means users and the node do not have to check it themselves.

**Parameters**

| Name | Type | Description |
|------|------|-------------|
| `withdrawalConfig` | `WithdrawalConfig` | The invalid withdrawal configuration |

## `SelfHostedApplicationFactory`

To deploy an `Application` together with a new `Authority` in one transaction, use the `SelfHostedApplicationFactory`, which deploys through an `ApplicationFactory` and an `AuthorityFactory` and leaves the application ownerless. See the [SelfHostedApplicationFactory](./self-hosted-application-factory.md) reference.

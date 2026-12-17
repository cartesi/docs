> For the complete documentation index, see [llms.txt](https://docs.cartesi.io/llms.txt)

---
id: self-hosted-application-factory
title: SelfHostedApplicationFactory
resources:
  - url: https://github.com/cartesi/rollups-contracts/blob/v3.0.0-alpha.10/src/dapp/SelfHostedApplicationFactory.sol
    title: SelfHostedApplicationFactory contract
  - url: https://github.com/cartesi/rollups-contracts/blob/v3.0.0-alpha.10/src/dapp/ISelfHostedApplicationFactory.sol
    title: ISelfHostedApplicationFactory interface
---

`SelfHostedApplicationFactory` deploys a new [`Authority`](./consensus/authority/authority.md) and a new [`Application`](./application.md) already linked to it, deterministically, in a single transaction. The Application uses the new Authority as its outputs Merkle root validator. The factory holds the addresses of an `AuthorityFactory` and an [`ApplicationFactory`](./application-factory.md), set in its constructor. It is the factory that `cartesi-rollups-cli deploy application` uses when no `--consensus` is given (and the application is not a PRT application).

The Application is deployed with the self-hosted factory as its initial owner, and the factory renounces ownership in the same transaction. Self-hosted applications are therefore **ownerless** from the start and can never migrate to another outputs Merkle root validator (`migrateToOutputsMerkleRootValidator` is `onlyOwner`).

Because it deploys through the configured factories, a successful `deployContracts` call also emits `AuthorityCreated` (from the `AuthorityFactory`) and [`ApplicationCreated`](./application-factory.md#applicationcreated) (from the `ApplicationFactory`, with the self-hosted factory address as `appOwner`).

## Constructor

```solidity
constructor(
    IAuthorityFactory authorityFactory,
    IApplicationFactory applicationFactory
)
```

The constructor stores the two factories used by every deployment.

| Name | Type | Description |
|------|------|-------------|
| `authorityFactory` | `IAuthorityFactory` | The authority factory |
| `applicationFactory` | `IApplicationFactory` | The application factory |

## `deployContracts()`

```solidity
function deployContracts(
    address authorityOwner,
    uint256 epochLength,
    uint256 claimStagingPeriod,
    bytes32 templateHash,
    IInputBox inputBox,
    WithdrawalConfig calldata withdrawalConfig,
    bytes32 salt
) external returns (IApplication application, IAuthority authority)
```

Deploys new application and authority contracts deterministically. The function performs three steps in one transaction:

1. It deploys an Authority for `authorityOwner` with the requested epoch length and claim staging period.
2. It deploys an Application that uses that Authority, the selected input box, and the supplied withdrawal configuration, with the factory itself as the initial owner.
3. It renounces the Application's ownership.

*Reverts if the authority owner address is zero (OpenZeppelin `OwnableInvalidOwner`). Reverts with `ZeroEpochLength` if the epoch length is zero, and with `InvalidWithdrawalConfig` if the withdrawal configuration is invalid.*

The `salt` is used for both CREATE2 deployments. Calling again with the same parameters and the same salt targets the same addresses, so the second deployment reverts.

**Parameters**

| Name | Type | Description |
|------|------|-------------|
| `authorityOwner` | `address` | The initial authority owner (the account that submits claims) |
| `epochLength` | `uint256` | The epoch length |
| `claimStagingPeriod` | `uint256` | The claim staging period, in number of blocks (see the [claim lifecycle](./consensus/overview.md#claim-lifecycle)) |
| `templateHash` | `bytes32` | The initial machine state hash |
| `inputBox` | `IInputBox` | The input box contract |
| `withdrawalConfig` | `WithdrawalConfig` | The withdrawal configuration (see [WithdrawalConfig](./withdrawal/withdrawal-config.md)) |
| `salt` | `bytes32` | The salt used to deterministically generate the addresses |

**Return Values**

| Name | Type | Description |
|------|------|-------------|
| `application` | `IApplication` | The application contract |
| `authority` | `IAuthority` | The authority contract |

## `calculateAddresses()`

```solidity
function calculateAddresses(
    address authorityOwner,
    uint256 epochLength,
    uint256 claimStagingPeriod,
    bytes32 templateHash,
    IInputBox inputBox,
    WithdrawalConfig calldata withdrawalConfig,
    bytes32 salt
) external view returns (address application, address authority)
```

Returns the addresses that `deployContracts()` will use, without deploying either contract. Every parameter must match the later deployment call. Parameters are the same as for [`deployContracts()`](#deploycontracts).

**Return Values**

| Name | Type | Description |
|------|------|-------------|
| `application` | `address` | The application address |
| `authority` | `address` | The authority address |

## `getAuthorityFactory()`

```solidity
function getAuthorityFactory() external view returns (IAuthorityFactory)
```

Get the factory used to deploy `IAuthority` contracts.

## `getApplicationFactory()`

```solidity
function getApplicationFactory() external view returns (IApplicationFactory)
```

Get the factory used to deploy `IApplication` contracts.

## `version()`

```solidity
function version() external pure returns (uint64 major, uint64 minor, uint64 patch, string memory preRelease, string memory buildMetadata)
```

Get the version of the contracts project, for example `(3, 0, 0, "alpha.10", "")`.

## Errors

The interface inherits `ZeroEpochLength()` (from `IConsensusFactoryErrors`) and [`InvalidWithdrawalConfig(WithdrawalConfig)`](./application-factory.md#invalidwithdrawalconfig) (from `IApplicationFactoryErrors`).

> For the complete documentation index, see [llms.txt](https://docs.cartesi.io/llms.txt)

---
id: send-inputs-and-assets
title: Sending inputs and assets
---

You can send two requests to an application depending on whether you want to change or read the state.

- **Advance**: In this request, any input data changes the state of the application.

- **Inspect**: This involves making an external HTTP API call to the Cartesi Node to read the application state without changing it.

## Advance and Inspect Requests

Here is a simple boilerplate application that shows the default implementation of the handle_advance and handle_inspect functions:

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import RequestHandlingJS from './snippets/request_handling_js.md';
import RequestHandlingGO from './snippets/request_handling_go.md';
import RequestHandlingCPP from './snippets/request_handling_cpp.md';

<Tabs>
  <TabItem value="JavaScript" label="JavaScript" default>
<pre><code>

<RequestHandlingJS />

</code></pre>
</TabItem>

<TabItem value="Python" label="Python">
<pre><code>

```python
from os import environ
import logging
import requests

logging.basicConfig(level="INFO")
logger = logging.getLogger(__name__)

rollup_server = environ["ROLLUP_HTTP_SERVER_URL"]
logger.info(f"HTTP rollup_server url is {rollup_server}")

def handle_advance(data):
   logger.info(f"Received advance request data {data}")
   return "accept"

def handle_inspect(data):
   logger.info(f"Received inspect request data {data}")
   return "accept"


handlers = {
   "advance_state": handle_advance,
   "inspect_state": handle_inspect,
}

finish = {"status": "accept"}

while True:
   logger.info("Sending finish")
   response = requests.post(rollup_server + "/finish", json=finish)
   logger.info(f"Received finish status {response.status_code}")
   if response.status_code == 202:
       logger.info("No pending rollup request, trying again")
   else:
       rollup_request = response.json()
       data = rollup_request["data"]
       handler = handlers[rollup_request["request_type"]]
       finish["status"] = handler(rollup_request["data"])

```

</code></pre>
</TabItem>

<TabItem value="Rust" label="Rust">
<pre><code>

```Rust
use json::{object, JsonValue};
use std::env;

pub async fn handle_advance(
    _client: &hyper::Client<hyper::client::HttpConnector>,
    _server_addr: &str,
    request: JsonValue,
) -> Result<&'static str, Box<dyn std::error::Error>> {
    println!("Received advance request data {}", &request);
    let _payload = request["data"]["payload"]
        .as_str()
        .ok_or("Missing payload")?;
    // TODO: add application logic here
    Ok("accept")
}

pub async fn handle_inspect(
    _client: &hyper::Client<hyper::client::HttpConnector>,
    _server_addr: &str,
    request: JsonValue,
) -> Result<&'static str, Box<dyn std::error::Error>> {
    println!("Received inspect request data {}", &request);
    let _payload = request["data"]["payload"]
        .as_str()
        .ok_or("Missing payload")?;
    // TODO: add application logic here
    Ok("accept")
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let client = hyper::Client::new();
    let server_addr = env::var("ROLLUP_HTTP_SERVER_URL")?;

    let mut status = "accept";
    loop {
        println!("Sending finish");
        let response = object! {"status" => status};
        let request = hyper::Request::builder()
            .method(hyper::Method::POST)
            .header(hyper::header::CONTENT_TYPE, "application/json")
            .uri(format!("{}/finish", &server_addr))
            .body(hyper::Body::from(response.dump()))?;
        let response = client.request(request).await?;
        println!("Received finish status {}", response.status());

        if response.status() == hyper::StatusCode::ACCEPTED {
            println!("No pending rollup request, trying again");
        } else {
            let body = hyper::body::to_bytes(response).await?;
            let utf = std::str::from_utf8(&body)?;
            let req = json::parse(utf)?;

            let request_type = req["request_type"]
                .as_str()
                .ok_or("request_type is not a string")?;
            status = match request_type {
                "advance_state" => handle_advance(&client, &server_addr[..], req).await?,
                "inspect_state" => handle_inspect(&client, &server_addr[..], req).await?,
                &_ => {
                    eprintln!("Unknown request type");
                    "reject"
                }
            };
        }
    }
}

```
</code></pre>
</TabItem>

<TabItem value="Go" label="Go">
<pre><code>

<RequestHandlingGO />

</code></pre>
</TabItem>

<TabItem value="C++" label="C++">
<pre><code>

<RequestHandlingCPP />

</code></pre>
</TabItem>

</Tabs>

As stated in the [creating an application section](./creating-an-application.md#implementing-your-application-logic), a typical Cartesi backend application has two primary functions, `handle_advance` and `handle_inspect,` these are defined to handle the two different types of requests. In the JavaScript and TypeScript templates, they are the `advance` and `inspect` handlers passed to `rollup.run()` from the [`@cartesi/rollup`](https://www.npmjs.com/package/@cartesi/rollup/v/1.0.0-alpha.3) package.

Your application listens to rollup requests, handles them asynchronously using defined handler functions, and communicates the completion status to the rollup server (in JavaScript and TypeScript, `@cartesi/rollup` reports it to the Cartesi Machine directly, from the value the handler returns).

Every starter project you create has this base code as a template, ready to receive inputs!

### Initiate an advance request

You can initiate an advance request by sending input from the CLI using Cast, Cartesi CLI, or a custom frontend client.

Advance requests involve sending input data to the base layer in a transaction to the InputBox contract, allowing the information to reach the application backend and trigger a change in the application's state.

![img](../../../static/img/v1.3/advance.jpg)

In the application architecture, here is how an advance request plays out.

- Step 1: Send an input to the [`addInput(address, bytes)`](../api-reference/contracts/input-box.md#addinput) function of the InputBox smart contract.

- Step 2: The Cartesi Node reads the data and gives it to the Cartesi machine for processing.

- Step 3: After the computation, the state is updated, and the results are sent back to the rollup server.

You can send inputs to your application with [Cast](https://book.getfoundry.sh/cast/), Cartesi CLI, or a custom web interface.

:::caution Be careful with devnet account 0
When you run your application with `cartesi run`, the local node signs its claims with devnet account 0 (`0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`), the first account of the anvil mnemonic. Send your own transactions from any other devnet account:

- `cartesi send` and `cartesi deposit` already use devnet account 8 (`0x23618e81E3f5cdF7f54C3d65f7FBc0aBf5B21E8f`) by default. If you pass `--from`, choose any account except account 0.
- When you sign transactions yourself, with `cast` or a wallet, do not use account 0. With the anvil mnemonic, pass a non-zero `--mnemonic-index` to `cast`.

Transactions from account 0 compete with the node's own transactions for the same nonce and can be dropped, even when the command that sent them reports success. If an input or a deposit does not reach your application, check that its transaction was mined, for example with `cast receipt <transaction hash>`.
:::

#### 1. Send inputs with Cast

```shell
cast send <InputBoxAddress> "addInput(address,bytes)" <ApplicationAddress> <EncodedPayload> --mnemonic <MNEMONIC> --mnemonic-index <INDEX> --rpc-url <RPC_URL>
```

This command sends the payload to the InputBox smart contract, initiating the advance request.

Replace placeholders like `<InputBoxAddress>`, `<ApplicationAddress>`, `<EncodedPayload>`, `<MNEMONIC>`, `<INDEX>` and `<RPC_URL>` with the actual addresses, payload, mnemonic, account index and RPC endpoint for your specific use case. On the local devnet, the RPC endpoint is `http://127.0.0.1:6751/anvil`, and you should use an index other than 0 (see the caution above).

You can obtain the relevant addresses by running `cartesi address-book`.

#### 2. Send inputs with Cartesi CLI

Cartesi CLI provides a convenient way of sending inputs to an application. Inputs to be sent to application can be in `Hex`, `String encoding`, `ABI encoding` or `ABI packed encoding` format.

To send an input, you could use the interactive or the direct option, for the interactive option run:

```shell
cartesi send
```

Response:

```shell
$ cartesi send
? Input
❯ String encoding
  Hex string encoding
  ABI encoding
  ABI packed encoding
```

From the response menu you proceed to select the input format then enter the input. While for the more direct option run:

```shell
cartesi send --encoding <encoding> <Input> 
```

For the above command, you replace `<encoding>` with your input format choice (`hex`, `string`, `abi` or `abi-packed`), then replace `<Input>` with your actual input text.

The `abi` and `abi-packed` encodings also need `--abi-params`, the list of parameter types and names, and take the values as one comma-separated argument; without `--abi-params` the command stops with `Undefined input-abi-params`. For example:

```shell
cartesi send --encoding abi --abi-params "uint256 a, address b" "42,0x70997970C51812dc3A010C7d01b50e0d17dc79C8"

cartesi send --encoding abi-packed --abi-params "uint256 a, address b" "42,0x70997970C51812dc3A010C7d01b50e0d17dc79C8"
```

The first command sends the standard ABI encoding, 64 bytes with each value padded to 32 bytes; the second sends the packed encoding, 52 bytes (32 for the `uint256` and 20 for the address).

:::note Sending Input from the Cartesi CLI?
Ensure you're calling the send command from the root directory of your project else, you would need to provide the project RPC_URL and application address to interact with the application from any random terminal.
:::

#### 3. Send inputs via a custom web app

You can create a custom frontend that interacts with your application.

Follow [the React.js tutorial to build a frontend for your application](../tutorials/react-frontend-application.md).

### Make Inspect calls

Inspect requests are HTTP `POST` requests to the node's `/inspect/<application>` endpoint. The node runs them on a temporary copy of the Cartesi Machine, so they never modify its state.

:::caution Inspect requests
Inspect requests are best suited for non-production use, such as debugging and testing. They may not function reliably in production environments, potentially leading to errors or disruptions.
:::

![img](../../../static/img/v1.3/inspect.jpg)

You can make a simple inspect call from your frontend client to retrieve reports.

To perform an Inspect call, use an HTTP POST request to `<address of the node>/inspect/<application name or address>` with a body containing the request payload. For example:

```shell
curl -X POST http://127.0.0.1:6751/inspect/demo-application \
  -d 'test'
```

Once the call's response is received, the payload is extracted from the response data, allowing the backend code to examine it and produce outputs as **reports**.

From a frontend client, here is an example of extracting the payload from an inspect request:

```javascript
const response = await fetch("http://127.0.0.1:6751/inspect/demo-application", {
  method: "POST",
  body: "test"
});

const result = await response.json();

for (let i in result.reports) {
  let payload = result.reports[i].payload;
  console.log("Report Payload:", payload);
}

```

:::note Interacting with Sample application?
Replacing `demo-application` above with the name or address of the sample application in the [creating an application](./creating-an-application.md#implementing-your-application-logic), then executing the inspect command would emit a report which would immediately be logged to the CLI and returned in the inspect response. The node does not store inspect reports, so they cannot be queried later through the JSON-RPC API: `cartesi_listReports` and `cartesi_getReport` only return reports emitted while processing advance requests.
:::

## Depositing Assets

The Cartesi CLI also enables sending/depositing assets to your application. It supports Ether, ERC-20, ERC-721 and ERC-1155 deposits, through the `ether`, `erc20`, `erc721`, `erc1155-single` and `erc1155-batch` subcommands.

To deposit assets, run:

```shell
cartesi deposit
```

Response:

```shell
? Select type of asset to deposit
❯ ether
  erc20
  erc721
  erc1155-single
  erc1155-batch
```

The `cartesi deposit` command by default sends from devnet account 8 (`0x23618e81E3f5cdF7f54C3d65f7FBc0aBf5B21E8f`; pass `--from` to choose another account, but not account 0, which the local node uses, see [Initiate an advance request](#initiate-an-advance-request)), and uses the default test erc20 and erc721 contract to interact with your application, but this can all be modified to fit your purpose better.

The devnet test tokens start with no supply, so on a fresh devnet `cartesi deposit erc20` stops with `✖ Insufficient balance` and `cartesi deposit erc721` with `✖ Token 1 does not exist`. Their mint functions are public: mint to devnet account 8 first, then deposit. Passing the amount or token ID as an argument does not skip the token address prompt; pass `--token` as well to run without prompts:

```shell
cast send $(cartesi address-book TestToken) "mint(uint256)" 1000000000000000000000 \
  --rpc-url http://127.0.0.1:6751/anvil \
  --private-key 0xdbda1821b80551c9d65939329250298aa3472ba22feea921c0cf5d620ea67b97
cast send $(cartesi address-book TestNFT) "mint(uint256)" 1 \
  --rpc-url http://127.0.0.1:6751/anvil \
  --private-key 0xdbda1821b80551c9d65939329250298aa3472ba22feea921c0cf5d620ea67b97

cartesi deposit erc20 100 --token $(cartesi address-book TestToken)
cartesi deposit erc721 1 --token $(cartesi address-book TestNFT)
```

The private key is the one of devnet account 8. See [Using the CLI test tokens](../tutorials/utilizing-the-cli-test-tokens.md) for the other mint functions and the ERC-1155 token.

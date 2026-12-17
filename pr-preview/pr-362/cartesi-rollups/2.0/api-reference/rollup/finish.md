> For the complete documentation index, see [llms.txt](https://docs.cartesi.io/llms.txt)

---
id: finish
title: "Finish and get next request"
description: "The backend calls this method to finish the current request and receive the next one."
sidebar_label: "Finish and get next request"
hide_title: true
hide_table_of_contents: true
api: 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
sidebar_class_name: "post api-method"
info_path: cartesi-rollups/_versioned_docs/version-2.0/api-reference/rollup/cartesi-rollup-http-api
custom_edit_url: null
---

import MethodEndpoint from "@theme/ApiExplorer/MethodEndpoint";
import ParamsDetails from "@theme/ParamsDetails";
import RequestSchema from "@theme/RequestSchema";
import StatusCodes from "@theme/StatusCodes";
import OperationTabs from "@theme/OperationTabs";
import TabItem from "@theme/TabItem";
import Heading from "@theme/Heading";

<Heading
  as={"h1"}
  className={"openapi__heading"}
  children={"Finish and get next request"}
>
</Heading>

<MethodEndpoint
  method={"post"}
  path={"/finish"}
  context={"endpoint"}
>
  
</MethodEndpoint>



The backend calls this method to finish the current request and receive the next one.
The response body holds the next request: `request_type` is `advance_state` or `inspect_state`, and `data` holds the request.
For advance-state requests, `data` contains the input metadata and the payload; for inspect-state requests, only the payload.

Set `status` to `accept` or `reject` for the request that was just processed. The first call, made before any request was received, must use `accept`: if it rejects, the node fails to create the application's machine (`failed to create machine: last request yielded as rejected`) and marks the application as `FAILED`, so it processes no inputs.

If an advance-state request is rejected, its notices and vouchers are discarded and the machine returns to the state it had before the input. Reports are kept.
For an inspect-state request, the status is returned to the caller in the inspect response (`Accepted` or `Rejected`); an inspect never changes the machine state.

The call blocks until the node sends the next request.


<Heading
  id={"request"}
  as={"h2"}
  className={"openapi-tabs__heading"}
  children={"Request"}
>
</Heading>

<ParamsDetails
  parameters={undefined}
>
  
</ParamsDetails>

<RequestSchema
  title={"Body"}
  body={{"content":{"application/json":{"schema":{"type":"object","required":["status"],"properties":{"status":{"type":"string","enum":["accept","reject"],"example":"accept"}},"title":"Finish"}}}}}
>
  
</RequestSchema>

<StatusCodes
  id={undefined}
  label={undefined}
  responses={{"200":{"description":"Finish accepted and next rollup request returned.","content":{"application/json":{"schema":{"type":"object","properties":{"request_type":{"type":"string","enum":["advance_state","inspect_state"],"example":"advance_state"},"data":{"type":"object","oneOf":[{"type":"object","properties":{"metadata":{"type":"object","properties":{"chain_id":{"type":"integer","format":"uint64","description":"Chain ID of the base layer.","example":31337},"app_contract":{"type":"string","description":"Address of the application contract.","example":"0xc1AAAC74d96e0508FfB6042493d9101776BfcdeF"},"msg_sender":{"type":"string","description":"Address of the account that sent the input to the InputBox. For deposits, this is the portal contract.","example":"0x23618e81E3f5cdF7f54C3d65f7FBc0aBf5B21E8f"},"block_number":{"type":"integer","format":"uint64","description":"Number of the block in which the input was added.","example":132},"block_timestamp":{"type":"integer","format":"uint64","description":"Timestamp of that block, in seconds since the Unix epoch.","example":1794857790},"prev_randao":{"type":"string","description":"The `prevrandao` value of that block, as a 32-byte hex string.","example":"0x1f2a4c0a2b9c9e7f6b4b1a3d5e7f90a1b2c3d4e5f60718293a4b5c6d7e8f9012"},"input_index":{"type":"integer","format":"uint64","description":"Index of the input among all inputs of the application, starting from 0.","example":0}},"title":"Metadata"},"payload":{"type":"string","description":"Binary data in Ethereum hex format: `0x` followed by two hexadecimal digits per byte.\nFor instance, `0xdeadbeef` is a payload of 4 bytes: 222, 173, 190 and 239.\nAn empty payload is `0x`. The `0x` prefix is required.\n","example":"0xdeadbeef","title":"Payload"}},"title":"Advance"},{"type":"object","properties":{"payload":{"type":"string","description":"Binary data in Ethereum hex format: `0x` followed by two hexadecimal digits per byte.\nFor instance, `0xdeadbeef` is a payload of 4 bytes: 222, 173, 190 and 239.\nAn empty payload is `0x`. The `0x` prefix is required.\n","example":"0xdeadbeef","title":"Payload"}},"title":"Inspect"}]}},"title":"RollupRequest"}}}},"400":{"description":"Invalid status, or the next request could not be read.","content":{"text/plain":{"schema":{"type":"string","description":"Error message.","example":"address not valid","title":"Error"}}}}}}
>
  
</StatusCodes>


      
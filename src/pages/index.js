import React from "react";
import Head from "@docusaurus/Head";
import { Redirect } from "@docusaurus/router";
import useBaseUrl from "@docusaurus/useBaseUrl";

const DESCRIPTION =
  "Any code. Ethereum's security. Build appchain rollups with languages, libraries, and tools you know and love.";

function Home() {
  // return <Redirect to="/cartesi-rollups" />;
  // return <Redirect to="/cartesi-rollups/2.0/getting-started" />;
  // useBaseUrl keeps the redirect correct under any baseUrl. Production uses "/"
  // (target unchanged), but PR previews are served from a sub-path where a bare
  // "/get-started" would resolve outside the preview and 404.
  // The homepage renders no <Layout>, so set the description here; otherwise
  // link previews (LinkedIn, Slack, X) have no og:description to show.
  return (
    <>
      <Head>
        <meta name="description" content={DESCRIPTION} />
        <meta property="og:description" content={DESCRIPTION} />
      </Head>
      <Redirect to={useBaseUrl("/get-started")} />
    </>
  );
}

export default Home;

import React from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import {
  useActivePlugin,
  useDocVersionSuggestions,
  useDocsPreferredVersion,
  useDocsVersion,
  useVersions,
} from "@docusaurus/plugin-content-docs/client";
import { ThemeClassNames } from "@docusaurus/theme-common";

// The stable release that pre-release (unreleased) versions point to.
const STABLE_VERSION_NAME = "1.5";

function UnreleasedVersionLabel({ versionLabel, stableVersion, onStableClick }) {
  return (
    <>
      This documentation is for Cartesi Rollups <b>{versionLabel}</b>, a
      pre-release that is still changing and is not ready for production use.
      {stableVersion && (
        <>
          {" "}
          For the current stable release, see{" "}
          <b>
            <Link to={stableVersion.path} onClick={onStableClick}>
              Cartesi Rollups {stableVersion.label}
            </Link>
          </b>
          .
        </>
      )}
    </>
  );
}

function UnmaintainedVersionLabel({ versionLabel }) {
  return (
    <>
      This is documentation for Cartesi Rollups <b>{versionLabel}</b>, which is
      no longer actively maintained.
    </>
  );
}

const BannerLabelComponents = {
  unreleased: UnreleasedVersionLabel,
  unmaintained: UnmaintainedVersionLabel,
};

function LatestVersionSuggestionLabel({ versionLabel, to, onClick }) {
  return (
    <>
      For up-to-date documentation, see the{" "}
      <b>
        <Link to={to} onClick={onClick}>
          latest version
        </Link>
      </b>{" "}
      ({versionLabel}).
    </>
  );
}

function DocVersionBannerEnabled({ className, versionMetadata }) {
  const { pluginId } = useActivePlugin({ failfast: true });
  const { savePreferredVersionName } = useDocsPreferredVersion(pluginId);
  const { latestDocSuggestion, latestVersionSuggestion } =
    useDocVersionSuggestions(pluginId);
  const versions = useVersions(pluginId);

  const getVersionMainDoc = (version) =>
    version.docs.find((doc) => doc.id === version.mainDocId);

  const latestVersionSuggestedDoc =
    latestDocSuggestion ?? getVersionMainDoc(latestVersionSuggestion);

  const BannerLabel = BannerLabelComponents[versionMetadata.banner];
  const stableVersion = versions.find(
    (version) => version.name === STABLE_VERSION_NAME,
  );

  return (
    <div
      className={clsx(
        className,
        ThemeClassNames.docs.docVersionBanner,
        "alert alert--warning margin-bottom--md"
      )}
      role="alert"
    >
      <div>
        <BannerLabel
          versionLabel={versionMetadata.label}
          stableVersion={
            stableVersion && stableVersion.name !== versionMetadata.version
              ? stableVersion
              : undefined
          }
          onStableClick={() =>
            stableVersion && savePreferredVersionName(stableVersion.name)
          }
        />
      </div>
      {!versionMetadata.isLast && (
        <div className="margin-top--md">
          <LatestVersionSuggestionLabel
            versionLabel={latestVersionSuggestion.label}
            to={latestVersionSuggestedDoc.path}
            onClick={() =>
              savePreferredVersionName(latestVersionSuggestion.name)
            }
          />
        </div>
      )}
    </div>
  );
}

export default function DocVersionBanner({ className }) {
  const versionMetadata = useDocsVersion();
  if (versionMetadata.banner) {
    return (
      <DocVersionBannerEnabled
        className={className}
        versionMetadata={versionMetadata}
      />
    );
  }
  return null;
}

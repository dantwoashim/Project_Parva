# Moving from the legacy platform

The calendar package now lives at the repository root. For the old API, SDKs, deployment manifests and research environment, use the [legacy branch](https://github.com/dantwoashim/Project_Parva/tree/legacy). The [original snapshot](https://github.com/dantwoashim/Project_Parva/tree/103fbe6366d51e7de21b35a0e0e083c354285a38) is pinned for reproducibility.

## Existing integrations

1. Keep clients that depend on the old routes on their existing deployment. Build the new service separately with the root Dockerfile and expose port 8080.
2. Install `parva-calendar` in a fresh environment. The old `parva-python` SDK also imports as `parva`.
3. Check requests against the new service at `/docs`. The new API uses `/v1` and returns `data`, `source` and `version`. Changing the URL prefix alone will break clients. The published JavaScript and Python SDKs target the older API.
4. Handle `working: null` as unknown. A missing closure in a partial year cannot establish a working day. CSV results carry source information per row.
5. Test the routes and response fields your clients use before changing traffic. Keep the old service available for features without equivalents, including the research endpoints.

## Evidence

[Research materials](../research/README.md) and [source datasets](../data/) are separate from the versioned [runtime records](../src/parva/data/). Document corrections in the runtime release ledger and retain frozen forecasts and historical fixtures unchanged.

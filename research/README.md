# Research and reference data

These files preserve the evidence behind earlier versions of Project Parva. The calendar package uses its own [reviewed records](../src/parva/data/). Historical benchmark scores describe the software that produced them.

| Area | Materials |
| --- | --- |
| Future BS | [Methods](docs/future_bs/METHODOLOGY.md), [forecast freeze](docs/future_bs/V7_FORECAST_FREEZE.md), [forecast data](../data/future_bs/), [research code](backend/app/research/future_bs/), [scripts](scripts/future_bs/) |
| Manuscript | [Prospective forecasting of Nepali BS month boundaries, original edition](https://github.com/dantwoashim/Project_Parva/blob/103fbe6366d51e7de21b35a0e0e083c354285a38/docs/future_bs/PROSPECTIVE_FORECASTING_OF_NEPALI_BS_MONTH_BOUNDARIES.md) |
| Source records | [Data inventory](../data/), [archived notices](../data/source_archive/moha/), [ground truth](../data/ground_truth/), [ephemeris](../data/ephemeris/) |
| Validation | [Reference fixtures](tests/fixtures/), [conformance](conformance/), [benchmark results](public-benchmark/results/), [reports](reports/), [case studies](docs/research/) |

## Reproducing earlier results

The files here retain the original paths in their text and imports. Some depend on the archived backend, configuration and dependency manifests. Run historical commands in a separate checkout of the complete snapshot from the repository root.

```sh
git worktree add --detach ../parva-replay 103fbe6366d51e7de21b35a0e0e083c354285a38
cd ../parva-replay
```

Follow the [original reproduction notes](https://github.com/dantwoashim/Project_Parva/blob/103fbe6366d51e7de21b35a0e0e083c354285a38/docs/future_bs/ACCURACY_REPRODUCIBILITY.md) there. For the current calendar, use the [root verification instructions](../README.md#verify).

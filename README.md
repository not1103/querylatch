# QueryLatch · Google Ads negative keyword checker

[**Try the sample**](https://querylatch.noblebag4.chatgpt.site/?src=github#demo) · [Run a local audit](https://querylatch.noblebag4.chatgpt.site/?src=github) · [Download the sample CSV](dist/sample.csv)

[繁體中文](https://querylatch.noblebag4.chatgpt.site/zh?src=github) · [Español](https://querylatch.noblebag4.chatgpt.site/es?src=github) · [Português](https://querylatch.noblebag4.chatgpt.site/pt?src=github) · [日本語](https://querylatch.noblebag4.chatgpt.site/ja?src=github)

Replay a proposed negative keyword list against a Google Ads Search terms CSV. Your report stays in your browser. No sign-in or Google Ads API access is required.

**Which search does a broad negative for `free` block?**

- A. `free running shoes`
- B. `running shoes free shipping`
- Both searches

[**Check your answer in the two-row quiz**](https://querylatch.noblebag4.chatgpt.site/free-shipping?src=github) · [繁體中文](https://querylatch.noblebag4.chatgpt.site/free-shipping-zh?src=github) · [Español](https://querylatch.noblebag4.chatgpt.site/free-shipping-es?src=github) · [Português](https://querylatch.noblebag4.chatgpt.site/free-shipping-pt?src=github) · [日本語](https://querylatch.noblebag4.chatgpt.site/free-shipping-ja?src=github)

Switch the example to an exact negative, then open both rows in the checker. The figures come from the [fictional shoe store report](dist/sample.csv). Share the quiz with your team without sending any of your account data.

Watch the 18.5-second example with captions in [English](https://querylatch.noblebag4.chatgpt.site/guide?src=github#walkthrough), [繁體中文](https://querylatch.noblebag4.chatgpt.site/guide-zh?src=github#walkthrough), [Español](https://querylatch.noblebag4.chatgpt.site/guide-es?src=github#walkthrough), [Português](https://querylatch.noblebag4.chatgpt.site/guide-pt?src=github#walkthrough) or [日本語](https://querylatch.noblebag4.chatgpt.site/guide-ja?src=github#walkthrough). Each guide includes the MP4 and a sample CSV.

[![Sample conflict review, switching rules off and comparing a draft](walkthrough.gif)](https://querylatch.noblebag4.chatgpt.site/?src=github#demo)

## A 30-second experiment

In the fictional shoe store example, four negatives match 18 historical conversions. Disable `free`. The total falls to 14, even though that rule alone matches 15. Eleven conversions still match other negatives. The **exclusive** count tells you what a single change actually affects.

Restore all four rules. Open **Compare an exact-only draft** to generate and replay these three exact negatives.

```text
[free running shoes]
[cheap shoe repair]
[used sneakers]
```

The revised sample matches three historical rows costing USD 198.50 and zero conversions. Spend is historical. No savings are implied.

[Compare three agency reports](https://querylatch.noblebag4.chatgpt.site/agency?src=github) made from the same fictional CSV. Treat all four exclusions as account-wide for 18 matched conversions. Apply the actual campaign and ad group targets for 14. Disable the Shipping list and 12 remain. These are example reports from the separate agency edition.

## Use your data

1. Download a Search terms report for one account, one date range and one currency. Include **Search term** and **Conversions**. Optional columns are **Campaign**, **Ad group**, **Cost**, **Conv. value** and **Currency code**.
2. Choose the report or paste a table. Enter one negative per line, using `broad`, `"phrase"` or `[exact]` notation. Choose a decimal separator.
3. Select the campaign and ad group where the list will apply. Check individual matches, disable rules, and export the active list and review CSV separately.
4. Review any changes in Google Ads yourself. This tool cannot modify an account.

## Run offline

Download the release ZIP, unzip it and open **index.html**. From a checkout, open **dist/index.html**. No package install, remote fonts or build step. The optional agency enquiry opens the hosted site. No report data travels with it.

For a local server and engine tests, use Python 3 and Node.js 20+.

```sh
node --test test.cjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:8080/. The free browser app lives in this repository. The hosted contact endpoint is separate.

## International reports

Use one currency per file and include the currency code, particularly for ambiguous symbols. A dollar sign alone does not distinguish USD from HKD. If an older version accepted mixed currency symbols, split the report by currency and run the check again.

- Select the language before loading a report. Switching languages clears the workspace after confirmation.
- Choose the comma for 1.234,56 or the point for 1,234.56. Spanish and Portuguese default to a comma. Do not mix currencies in a file. A blank conversion count stops the audit. Enter 0 only for a confirmed zero. Keep one column per metric.
- The included [heading list](translations/headings.txt) extends the standard English and Chinese names with localized aliases. Rename an unrecognized heading in a copy of your file.
- Chinese, Japanese and Thai use browser word segmentation when available. Review brand names and compound words manually. Each language includes its own sample CSV, negative list and illustrated calculations in the matching guide. All sample amounts are fictional USD.
- The published app requires no build. To regenerate translations after editing the English interface, use Python 3 with beautifulsoup4 installed and run `python3 translations/build.py` from the repository root.

## Boundaries

Literal Search simulation only. Broad uses all words in any order. Phrase requires a contiguous sequence. Exact requires the full normalized query. The first 16 words are used for broad and phrase. Misspellings, punctuation, languages without spaces and omitted low-volume terms may differ from Google. Use up to 50,000 rows, 1,000 negatives and 12 MB per file. Heavy overlaps may need smaller batches.

[Google's matching guidance](https://support.google.com/google-ads/answer/2453972?hl=en) · [Report documentation](https://support.google.com/google-ads/answer/2472708?hl=en)

Share feedback through Issues using fictional examples only. Never post client data. QueryLatch is independent of Google.

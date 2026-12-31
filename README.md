# QueryLatch · Google Ads negative keyword checker

[![NoLogin directory badge](https://nologin.tools/badges/flat.svg)](https://nologin.tools/badge) [NoLogin verified the GitHub Pages edition on 31 December 2026](https://nologin.tools/badge/not1103-github-io-querylatch) · [Read the 83/100 review](https://nologin.tools/tool/not1103-github-io-querylatch)

[Run the free browser edition](https://not1103.github.io/querylatch/?src=github&t=readme) · [View the free source](dist/) · [Compare editions](https://querylatch.noblebag4.chatgpt.site/plans?src=github&t=readme)

Would excluding `free` also block a customer looking for `running shoes free shipping`? Try a single negative or replay an entire list against a Google Ads Search terms report. Your search terms and files stay in your browser. No sign-in or Google Ads account access required.

[**Read the five-search comparison**](https://querylatch.noblebag4.chatgpt.site/compare?src=github&t=readme) · [繁中實測](https://querylatch.noblebag4.chatgpt.site/compare-zh?src=github&t=readme)

Three free tools found the same four rows. Our first revision passed three checks and still let a job seeker through. Download the inputs and see the fourth decision.

The standalone browser edition above and the offline files here need no email. Hosted samples also open without email. On the hosted site, enter your email to reveal all rows of a custom check. [Data handling](https://querylatch.noblebag4.chatgpt.site/privacy#result-privacy)

**No CSV handy?** [Compare broad, phrase and exact](https://querylatch.noblebag4.chatgpt.site/negative-keyword-tester?src=github&t=readme) on four sample searches. Replace them with up to 50 of your own, then download the comparison as a CSV.

| Language | One keyword | Full audit | Two searches | 18.5 s demo |
| --- | --- | --- | --- | --- |
| English | [Test one keyword](https://querylatch.noblebag4.chatgpt.site/negative-keyword-tester?src=github&t=readme) | [Review a CSV](https://querylatch.noblebag4.chatgpt.site/?src=github&t=readme) | [Quiz](https://querylatch.noblebag4.chatgpt.site/free-shipping?src=github&t=readme) | [Watch](https://querylatch.noblebag4.chatgpt.site/guide?src=github&t=readme#walkthrough) |
| 繁體中文 | [試一個否定字](https://querylatch.noblebag4.chatgpt.site/negative-keyword-tester-zh?src=github&t=readme) | [檢查 CSV](https://querylatch.noblebag4.chatgpt.site/zh?src=github&t=readme) | [小測驗](https://querylatch.noblebag4.chatgpt.site/free-shipping-zh?src=github&t=readme) | [睇示範](https://querylatch.noblebag4.chatgpt.site/guide-zh?src=github&t=readme#walkthrough) |
| Español | [Probar una negativa](https://querylatch.noblebag4.chatgpt.site/negative-keyword-tester-es?src=github&t=readme) | [Revisar CSV](https://querylatch.noblebag4.chatgpt.site/es?src=github&t=readme) | [Prueba](https://querylatch.noblebag4.chatgpt.site/free-shipping-es?src=github&t=readme) | [Ver vídeo](https://querylatch.noblebag4.chatgpt.site/guide-es?src=github&t=readme#walkthrough) |
| Português | [Testar uma negativa](https://querylatch.noblebag4.chatgpt.site/negative-keyword-tester-pt?src=github&t=readme) | [Verificar CSV](https://querylatch.noblebag4.chatgpt.site/pt?src=github&t=readme) | [Quiz](https://querylatch.noblebag4.chatgpt.site/free-shipping-pt?src=github&t=readme) | [Ver vídeo](https://querylatch.noblebag4.chatgpt.site/guide-pt?src=github&t=readme#walkthrough) |
| 日本語 | [除外キーワードを試す](https://querylatch.noblebag4.chatgpt.site/negative-keyword-tester-ja?src=github&t=readme) | [CSV を確認](https://querylatch.noblebag4.chatgpt.site/ja?src=github&t=readme) | [クイズ](https://querylatch.noblebag4.chatgpt.site/free-shipping-ja?src=github&t=readme) | [動画を見る](https://querylatch.noblebag4.chatgpt.site/guide-ja?src=github&t=readme#walkthrough) |

[**Run the full sample**](https://querylatch.noblebag4.chatgpt.site/?src=github&t=readme#demo) · [Download the fictional shoe store CSV](dist/sample.csv)

[![Sample conflict review, switching rules off and comparing a draft](walkthrough.gif)](https://querylatch.noblebag4.chatgpt.site/?src=github&t=readme#demo)

## A 30-second experiment

In the fictional shoe store example, four negatives match 18 historical conversions. Disable `free`. The total falls to 14, even though that rule alone matches 15. Eleven conversions still match other negatives. The **exclusive** count tells you what a single change actually affects.

Restore all four rules. Open **Compare an exact-only draft** to generate and replay these three exact negatives.

```text
[free running shoes]
[cheap shoe repair]
[used sneakers]
```

The revised sample matches three historical rows costing USD 198.50 and zero conversions. Spend is historical. No savings are implied.

[Compare three agency reports](https://querylatch.noblebag4.chatgpt.site/agency?src=github&t=readme) made from the same fictional CSV. Treat all four exclusions as account-wide for 18 matched conversions. Apply the actual campaign and ad group targets for 14. Disable the Shipping list and 12 remain. These are example reports from the separate agency edition.

**Why do just two drop out?** Shipping matches 10 historical conversions. Eight also match `free` in the Running ad group. [Watch the 31-second Agency demo](https://querylatch.noblebag4.chatgpt.site/agency?src=github&t=readme#walkthrough) or [open the one-page client PDF](https://querylatch.noblebag4.chatgpt.site/agency-report.pdf) to see what changed. Both examples are free to view.

## Would you block “small jobs”?

A plumber wants repair enquiries and wants to exclude job applications. [Test `jobs` against three searches](https://querylatch.noblebag4.chatgpt.site/negative-keyword-tester?src=github&t=readme&example=jobs), then switch to `job`. Both broad and phrase negatives give the same result for each of these single words.

| Fictional search | `jobs` | `job` | `[jobs]` |
| --- | --- | --- | --- |
| plumber for small jobs near me | Blocked | Open | Open |
| plumber jobs near me | Blocked | Open | Open |
| apply for a plumbing job | Open | Blocked | Open |

Two exact negatives, `[plumber jobs near me]` and `[apply for a plumbing job]`, exclude just the two job searches in this example. Open means the tested rule allows that text. Other rules can still exclude it. Run `node --test --test-name-pattern="plumber" test.cjs` to reproduce all three rows.

Next, try a separate list with `jobs` and `"small jobs"`. Changing `jobs` to `[jobs]` still blocks the customer looking for a small repair because the second rule applies.

[Run the five-search example](https://querylatch.noblebag4.chatgpt.site/plans?src=github&t=readme#example). Pick **Review draft** and decide what to do with `jobs at a plumbing company`. All figures are fictional. You can check the result independently in this free tool with the [five-row CSV](https://querylatch.noblebag4.chatgpt.site/plumbing.csv) and [original negatives](https://querylatch.noblebag4.chatgpt.site/plumbing.txt).

**What if the customer drops out of next week’s report?** [Try the four saved decisions on a new list](https://querylatch.noblebag4.chatgpt.site/plans?src=github&t=readme#recheck). A broad `jobs` rule returns, and only three tests pass. To check the missing term for free, load the original five-row CSV above and paste the new negatives from the example. The rule still matches the repair search. The new report alone cannot tell you why that search is missing.

The download in this repository remains free. [Compare editions](https://querylatch.noblebag4.chatgpt.site/plans?src=github&t=readme) if you need saved tests for one reviewer (Solo, US$79 once) or campaign-specific lists and branded reports for an agency (Agency, US$499 once). Both paid editions are English desktop downloads, plus applicable tax.

## Use your data

1. Download a Search terms report for one account, one date range and one currency. Include **Search term** and **Conversions**. Optional columns are **Campaign**, **Ad group**, **Cost**, **Conv. value** and **Currency code**.
2. Choose the report or paste a table. Enter one negative per line, using `broad`, `"phrase"` or `[exact]` notation. Choose a decimal separator.
3. Select the campaign and ad group where the list will apply. Check individual matches, disable rules, and export the active list and review CSV separately.
4. Review any changes in Google Ads yourself. This tool cannot modify an account.

### Paste two columns from a spreadsheet

Copy **Keyword** and **Type** together with their English headers. Use the **Proposed negatives** box. To try it, open the sample, choose **Edit inputs** and paste this list.

```csv
Keyword,Type
free,Negative broad
shoe repair,Negative phrase
used sneakers,Negative exact
free shipping,Negative broad
```

The sample should show 18 matched conversions. Uncheck `free` to see 14. Download the example in your chosen language under **Two-column list?** next to the input.

- Tabs, commas and semicolons work. **Match type** is also accepted as the type header. Keep the keyword text plain and use the three explicit negative types shown above.
- Keep one target per list. Separate campaigns and ad groups before pasting. Extra columns, missing headers, positive match types and rows without a type stop the review.
- If you previously pasted spreadsheet columns into a version before 1.4.0, run the review again. An earlier version could include the match type in the words it searched for and miss a conflict.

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

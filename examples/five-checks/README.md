# Five Google Ads negative keyword checks

A plumber wants small jobs. A shop offers free shipping. What happens when the team excludes `jobs` or `free`?

[**Try one search in QueryLatch**](https://querylatch.noblebag4.chatgpt.site/negative-keyword-tester?src=github&t=audit) · [Overlap](#overlap) · [Storage](#storage) · [Shipping](#shipping) · [Local](#local) · [Software](#software)

Each screenshot comes from a QueryLatch test run. Inputs are illustrative. The conversion counts are simulated. A match tells you that the tested rule excludes that text. It cannot tell you how many customers were lost.

## Overlap

`plumber for small jobs near me` has four conversions in our five-row sample. Both `jobs` and `"small jobs"` match it. Four plus four is **four** here. Uncheck either rule and the other still blocks that row. Uncheck both and `[plumber jobs near me]` still blocks that particular job search.

[Download the five sample rows](https://querylatch.noblebag4.chatgpt.site/plumbing.csv) and [the three exclusions](https://querylatch.noblebag4.chatgpt.site/plumbing.txt) to [repeat this check](https://querylatch.noblebag4.chatgpt.site/?src=github&t=audit).

![QueryLatch demo. Four of five searches match. The jobs and small jobs rules each match the same four simulated conversions, with zero unique to either rule.](overlap.png)

## Storage

Would a customer say `mini storage`? Both `mini` and `"mini"` exclude it. Switching to `[mini]` keeps that two-word search eligible under this rule. List another product name your team would want to protect.

![The search mini storage with the negative mini. Broad and phrase each match one row. Exact matches none.](storage.png)

## Shipping

In `free shipping sectional sofa`, the word `free` describes the delivery. The broad and phrase negatives both match this row. Compare it with a request for a free sofa before deciding whether to exclude the single word.

![The negative free matches free shipping sectional sofa in broad and phrase modes. Negative exact leaves the query open.](shipping.png)

## Local

Test `near me` against `free salon marketing audit` and `salon marketing agency near me`. Only the second search matches the phrase negative. Check which local campaigns share the list before applying the rule.

![The phrase near me blocks salon marketing agency near me but leaves free salon marketing audit open.](local.png)

## Software

The negative `[expense report software]` excludes the identical product search, even if that is exactly what you sell. Check which campaign should remain eligible for the term. Test one more row by adding a word like `pricing`.

![The query and negative are both expense report software. Broad, phrase and exact match one out of one.](software.png)

## Try your own

Pick one search you want to keep and one you want to exclude. Write down the expected outcome for each, then [compare broad, phrase and exact match](https://querylatch.noblebag4.chatgpt.site/negative-keyword-tester?src=github&t=audit). Check overlapping lists in the target campaign before editing Google Ads.

No sign-in is required. Hosted sample results are open. Full results for your own inputs require an email on the hosted site. The [standalone edition](../../README.md) also runs offline without email.

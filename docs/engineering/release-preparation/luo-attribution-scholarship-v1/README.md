# Scholarly lead on the Luo Hongxian attribution

This is a bibliographic research record, **not authentication of a historical edition or a release source**. The independently authored article is 陳昭吟, “道經中署名羅洪先之著作考辨”, *成大中文學報* 75 (December 2021), pp. 33–74. Its [publisher-hosted PDF](https://chinese.ncku.edu.tw/var/file/142/1142/img/4253/7502.pdf) was read on 2026-11-18; the observed file's full-byte SHA-256 and size are recorded in [source.json](source.json). The PDF itself is not redistributed here, and rights to reproduce its text remain **UNRESOLVED**.

## Bounded relevance

On pp. 57–62, Chen discusses the preface attributed to 羅洪先 in copies of 紫微斗數全書 and 紫微斗數全集. Chen argues against that attribution using, among other things, its absence from collected writings, biographical/contextual considerations and a comparison of the editions sampled. The article also reports other scholars' differing views. These are **attributed scholarly arguments**, not an independently established final determination of authorship, a claim that every edition is inauthentic, or proof of the meaning of any astrological passage.

The article's p. 60 table identifies a 金陵益軒唐謙 printing of 新刊希夷陳先生紫微斗數全集 as held by **Toyo Bunko**, with a reported June 1942 accession. It separately identifies the National Archives of Japan's 全書. This is a potentially useful institutional lead, not proof that the two share or lack a common textual ancestor, and not verification of the inaccessible third-party 105-image reader's identity. No individual folio or institutional catalog identifier has been verified in this packet.

The existing B3 [source catalog](../../../knowledge/sources.json) already treats the traditional attribution as unverified; this evidence must not silently overwrite that historical record or promote a source to `AUTHENTICATED`. The online [Tiệp Lãm edition lead](../jielan-edition-lead-v1/README.md) reports a 1581 edition claim; reconcile its preface and supplements against primary images before generalizing any chronology from Chen's sampled editions.

## Reproduction and next gate

Obtain the PDF from its publisher, then run `node scripts/research/verify-luo-attribution-source.mjs <pdf-path>` to compare its complete bytes with the observed SHA-256. A hash establishes byte identity only, not the truth of the article's conclusions or a right to redistribute it. Locate the Toyo Bunko catalog record and accessible original images; check specific folios, textual relationships and rights independently before using any passage as classical evidence. Source status, historical author attribution, edition authentication and rights remain unresolved.

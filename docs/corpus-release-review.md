# Corpus release review

## Version 0.4: eight more records and corrected texts

Completed December 24, 2026, China time. Version 0.4 adds four poets (Bedil, Abulqosim Lohuti, Mirzo Tursunzoda, Loiq Sherali), three history and culture records (Ismoil Somoni, Navruz, Shashmaqom) and one book (“The Tajiks” by Bobojon Ghafurov). Together there are 50 records, linked to 67 sources.

- Poems by Lohuti, Tursunzoda and Loiq are not quoted, because modern verse is under copyright. The records state facts only.
- Records of several poets now also state facts that readers asked for, such as the burial place of Rudaki, with their sources.
- A second AI reviewer read all Tajik, Persian and Russian texts of the records and the interface. Its corrections of grammar and wording were compared with the records before they were applied.
- **No native-speaking specialist has reviewed the texts yet.** One spelling is marked for that review: «Бӯи ҷӯи» or «Бӯйи ҷӯйи» in the first line of Rudaki’s poem.

## Version 0.3: 26 more records

Completed December 23, 2026, China time. Version 0.3 adds eight poets, six poems, four proverbs, one history record, three words and four books. Together with the first 16 records there are 42, linked to 46 sources.

- Each new record names the sources for its facts. The verses follow the linked editions. The Tajik Cyrillic texts are renderings of the same lines.
- Where sources disagree, the record says so. Nosir Khusrav's death is given as a range, 1072–1088, and Hafez's birth as around 1320.
- The Golestan record was rewritten in all four languages to state its form, its date and the place of the couplet “The children of Adam”.
- Titles, summaries, translations and the word-by-word meanings of the eight couplets were written with AI assistance and checked against the sources by the same tools. **No native-speaking specialist has reviewed them yet.**

`npm run audit:corpus` checks every record for sources, rights, four languages and Unicode form. The [manifest](../data/release-manifest.json) lists all records.

## Versions 0.1 and 0.2: the first 16 records

Source and language pass completed December 6, 2026, China time. The release candidate contains 16 records in four reading languages. Every record was checked against the sources listed below. The textual review checked that the language versions agree on the underlying claim or sense. The translations and commentary are AI-assisted editorial readings with source checks. Independent human literary and language sign-off remains open.

| Record | What may be published | Review result |
|---|---|---|
| Rudaki | Public biographical facts and project summary | Confirmed early New Persian poetry, music, Nasr II’s Bukhara court, the approximate death year and limited surviving corpus. Clarified the Tajik account of his music. |
| Saʿdi of Shiraz | Public biographical facts and project summary | Confirmed the thirteenth-century poet and prose writer, Shiraz and the combination of poetry and prose in the *Golestan*. Added a manuscript catalogue and the Ganjoor biography and works index. |
| The scent of the Muliyan stream | One classical Persian couplet, Tajik Cyrillic rendering, and project English and Russian translations | Checked against the Persian edition and Askar Hakim’s published Tajik reading. Preserved the repeated ending. The note identifies the Nasr II story as a later account. |
| The children of Adam | One classical Persian couplet, Tajik Cyrillic rendering, and project English and Russian translations | Kept the selected text’s wording and noted the variant. Chose the attested **Банӣ** spelling without treating alternatives as errors. Reworked the translations to retain the shared origin and parts metaphor. |
| Out of sight, out of mind | Traditional Tajik wording and project editorial reading | The 2019 linguistics bulletin attests the phrase. The project labels the connection with Rudaki’s couplet as an interpretation. |
| The fearful person has four eyes | Traditional Tajik wording and project editorial reading | The same bulletin gives the phrase and its Russian equivalent. Removed an unnecessary English wolf comparison. |
| The Samanid court | Historical facts and project summary | Confirmed literary patronage in Khorasan and Transoxiana. The text describes Rudaki as one example. |
| Bukhara as a literary capital | Historical facts and project summary | Confirmed the administrative capital, Arabic-language scholarship and New Persian literature. Replaced the vague geographic reference with the Muliyan stream and estate. |
| būy · scent | Lexical fact and new contextual gloss | Confirmed that the word names the physical scent in the first line. |
| jūy · stream | Lexical fact and new contextual gloss | Clarified that it can denote a small stream or water channel and that Muliyan is its name here. |
| yār · dear companion | Lexical fact and new contextual gloss | Preserved the possible readings of friend, companion, or beloved. The modifier gives the affectionate tone. |
| yād · memory | Lexical fact and new contextual gloss | Confirmed memory or remembrance and identified its parallel with the first line. |
| gawhar · essence | Lexical fact and new contextual gloss | Checked the jewel and figurative essence or origin senses in Moʿin. The verse uses the figurative sense. |
| Saʿid Nafisi’s edition of Rudaki | Bibliographic metadata and scholarly-source links | Confirmed the three-volume Tehran edition dated 1931–40 in Iranica. Added a university library holding for an individual volume. |
| Golestan | Bibliographic metadata and scholarly-source links | Confirmed completion in 1258. The chapter and story numbers are specific to the Ganjoor edition. |
| Shahnama · Book of Kings | Bibliographic metadata and scholarly-source links | Confirmed Ferdowsi’s epic and its legendary and historical scope. The library and Smithsonian links give more context without republishing an edition. |

The [machine-readable manifest](../data/release-manifest.json) maps all sixteen records to their citations and distinguishes the status of each text field. The browser labels the classical excerpt, rendering or project translation. See [Attribution](attribution.md) for the terms, and [Rights research](release-rights-research.md) for the publisher and legal references.

**Excluded from the release** are the original Flutter code and data, commercial artwork and audio, scanned pages, modern third-party translations and annotations, full books, private account metadata, and the upstream optional JavaScript bundle whose constituent notices were incomplete.

Some Iranica URLs returned HTTP 403 in direct automated checks. The indexed publisher material was readable for the claims above, and alternate university, archive, and literary sources are included where they add independent access. Publisher access varies by client and region.

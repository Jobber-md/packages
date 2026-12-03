# Third-party notices

## The list of common passwords (`src/common.ts`)

Derived from `passwords.json` of [`@zxcvbn-ts/language-common`](https://github.com/zxcvbn-ts/zxcvbn) (MIT), whose notice
says:

> passwords.json
> Source: Mark Burnett's ten million passwords release
> (https://medium.com/xato-security/today-i-am-releasing-ten-million-passwords-b6278bbe7495)
> License: the source author states that he is releasing the data set to the public domain
> (see the source article above). No position is taken here on the legal effect of that
> dedication in every jurisdiction.

Changed here: the first 5000 words of letters and digits, without those that the package's own rules find.

## The idea

Estimating a password by the cheapest way to put it together, and the limits of the five scores, are from
[zxcvbn](https://github.com/dropbox/zxcvbn) by Dropbox, Inc. (MIT). No code of it is here.

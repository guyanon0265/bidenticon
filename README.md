# bidenticon

[![MIT License](https://img.shields.io/badge/license-MIT-green)](https://opensource.org/licenses/MIT)

An npm library used to create bi-directional 5x5 identicons, or bidenticons.  
A bidenticon encodes its data into a 21-character token that holds its grid and color data.  
The data can be used to construct a PNG, and vice versa.

## Install

```bash
npm install bidenticon
# or 
pnpm add bidenticon
```

## Usage

In JavaScript:

```js
import { Identicon } from 'bidenticon';

const png = Identicon.fromSeed('example').toPng();
const token = Identicon.fromPng(png).toToken();
```
A DataURI format is available for use in web development:

```html
<img id="avatar">

<script type="module">
  import { Identicon } from 'bidenticon';

  const img = document.getElementById('avatar');
  img.src = Identicon.fromSeed('example').toDataUri();
</script>
```

### HTTP API

Query the endpoint `https://bidenticon-http.vercel.app` with the following paths:

| Path                      | Generates            |
| :------------------------ | :------------------- |
| `/random.[format]`        | random on reload     |
| `/token/[token].[format]` | from the given token |
| `/[seed].[format]`        | from the given seed  |

Valid formats: `.png`, `.svg`

Additional parameters: `?size=`

---

![Random bidenticon](https://bidenticon-http.vercel.app/random.png?size=64&n=1)
![Random bidenticon](https://bidenticon-http.vercel.app/random.png?size=64&n=2)
![Random bidenticon](https://bidenticon-http.vercel.app/random.png?size=64&n=3)
![Random bidenticon](https://bidenticon-http.vercel.app/random.png?size=64&n=4)
![Random bidenticon](https://bidenticon-http.vercel.app/random.png?size=64&n=5)

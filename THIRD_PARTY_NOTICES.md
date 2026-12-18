# Third-Party Notices

The [MIT License](LICENSE) covers original Traceborn code. It does not grant rights to independent software, models, artwork or third-party references.

## Optional speech components

The browser downloads these components at runtime when on-device voice is used. Their packages, WebAssembly binaries and model weights are not stored in this repository.

| Component | Source and terms |
| --- | --- |
| Transformers.js 3.7.2 | Hugging Face · [package](https://www.npmjs.com/package/@huggingface/transformers/v/3.7.2) delivered via [jsDelivr](https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/) · [Apache License 2.0](https://github.com/huggingface/transformers.js/blob/main/LICENSE) |
| ONNX Runtime Web | Microsoft · [MIT License](https://github.com/microsoft/onnxruntime/blob/main/LICENSE) and [upstream third-party notices](https://github.com/microsoft/onnxruntime/blob/main/ThirdPartyNotices.txt) |
| Whisper Tiny | [ONNX Community conversion](https://huggingface.co/onnx-community/whisper-tiny) of [OpenAI Whisper Tiny](https://huggingface.co/openai/whisper-tiny) · see model notes below |

The ONNX conversion card identifies the base model without a separate license label. The Hugging Face base model card lists [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0), while [OpenAI’s Whisper repository](https://github.com/openai/whisper#license) states [MIT](https://github.com/openai/whisper/blob/main/LICENSE) for code and weights. Check the terms of the exact files before bundling or redistributing weights. Preserve applicable license texts and notices if you vendor these dependencies.

## Artwork and references

- **Demo lion** — [lion.js](lion.js) contains an AI-generated JPEG created for the Traceborn demo. The code license does not grant a separate license to the image. Replace it with your own artwork if you need independently documented media rights.
- **Wikimedia Commons** — Search results and thumbnails are fetched at runtime. No Commons collection is bundled. Each file has its own terms. Open **Export → Reference credits and license** for the selected online source. Record attribution separately before sharing, as the exported media does not embed the credit. See [Commons reuse guidance](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia).
- **Uploads** — Use material you own or have permission to adapt. Check that the source permits your intended use, including sharing adaptations. Respect any attribution and share-alike conditions.

A practical credit for an adapted reference is “Title” by Creator (source URL), licensed under License Name and Version (license URL). Add a short description of your changes, such as “Cropped, recolored and animated in Traceborn.”

## Fonts and icons

The studio uses fonts available on the device and inline SVG paths in the application source. No font binaries or separate icon package are distributed. Browser speech, recording and language-model APIs depend on the browser provider’s terms.

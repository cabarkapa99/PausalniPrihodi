import { EXPERIMENTAL_TableFeature, type FeatureProviderServer } from "@payloadcms/richtext-lexical";

// The rich-text features of the CMS (guides and legal pages) and of the Markdown converter that
// turns src/content/*.md into the same format: Payload's defaults plus tables, which the guides use.
// The provider type follows Payload's own (defaultEditorFeatures is FeatureProviderServer<any, ...>).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyFeature = FeatureProviderServer<any, any, any>;

export const editorFeatures = ({ defaultFeatures }: { defaultFeatures: AnyFeature[] }): AnyFeature[] => [
  ...defaultFeatures,
  EXPERIMENTAL_TableFeature(),
];

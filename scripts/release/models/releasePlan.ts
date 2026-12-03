/**
 * What the release workflow does for the current commit, see {@link planRelease}.
 */
export type ReleasePlan =
    | {
          /** Changesets are pending: open or update the version pull request. */
          mode: 'version';
      }
    | {
          /** Nothing to do. */
          mode: 'none';
          /** Why nothing is released. */
          reason: string;
      }
    | {
          /** The npm dist-tag to publish under, see {@link distTag}. */
          distTag: string;
          /** Publish an already tagged version to npm, without tagging or releasing it again, see {@link planTag}. */
          mode: 'publish';
          /** The existing git tag to publish, `vN.x.y`. */
          tag: string;
          /** The library version at that tag, `N.x.y`. */
          version: string;
      }
    | {
          /** The npm dist-tag to publish under, see {@link distTag}. */
          distTag: string;
          /** Publish to npm, then tag the current commit and create a GitHub Release. */
          mode: 'release';
          /** The git tag to create, `vN.x.y`. */
          tag: string;
          /** The library version to release, `N.x.y`. */
          version: string;
      };

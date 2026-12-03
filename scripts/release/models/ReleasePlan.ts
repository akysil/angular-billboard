export type ReleasePlan =
    | {
          /** Changesets are pending: open or update the version pull request. */
          mode: 'version';
      }
    | {
          distTag: string;
          /** Publish an already tagged version to npm, without tagging or releasing it again. */
          mode: 'publish';
          tag: string;
          version: string;
      }
    | {
          distTag: string;
          /** Publish to npm, then tag the current commit and create a GitHub Release. */
          mode: 'release';
          tag: string;
          version: string;
      }
    | {
          mode: 'none';
          reason: string;
      };

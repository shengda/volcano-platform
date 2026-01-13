/**
 * @generated SignedSource<<1245f538b5567c9ea81960922b318e92>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { Fragment, ReaderFragment } from 'relay-runtime';
export type InvitationStatus = "ACCEPTED" | "PENDING" | "REJECTED";
export type RoleType = "ADMIN" | "MANAGER" | "USER";
import { FragmentRefs } from "relay-runtime";
export type TeamMembersTabPendingInvitationsFragment$data = {
  readonly invitations: ReadonlyArray<{
    readonly email: any;
    readonly firstName: string;
    readonly id: any;
    readonly lastName: string;
    readonly role: {
      readonly name: RoleType;
    };
    readonly status: InvitationStatus;
  }>;
  readonly " $fragmentType": "TeamMembersTabPendingInvitationsFragment";
};
export type TeamMembersTabPendingInvitationsFragment$key = {
  readonly " $data"?: TeamMembersTabPendingInvitationsFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"TeamMembersTabPendingInvitationsFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "TeamMembersTabPendingInvitationsFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "Invitation",
      "kind": "LinkedField",
      "name": "invitations",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "id",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "email",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "firstName",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "lastName",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "Role",
          "kind": "LinkedField",
          "name": "role",
          "plural": false,
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "name",
              "storageKey": null
            }
          ],
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "status",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "PendingInvitationsResponse",
  "abstractKey": null
};

(node as any).hash = "f66949b8d1ff7adc7359394dd4004f51";

export default node;

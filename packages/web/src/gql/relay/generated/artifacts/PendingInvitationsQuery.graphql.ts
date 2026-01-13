/**
 * @generated SignedSource<<8e7cf8cdfe846d53f45baf6927124abc>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest, Query } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type PendingInvitationsQuery$variables = {
  orgId: any;
};
export type PendingInvitationsQuery$data = {
  readonly pendingInvitations: {
    readonly " $fragmentSpreads": FragmentRefs<"TeamMembersTabPendingInvitationsFragment">;
  };
};
export type PendingInvitationsQuery = {
  response: PendingInvitationsQuery$data;
  variables: PendingInvitationsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "orgId"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "orgId",
    "variableName": "orgId"
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "PendingInvitationsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "PendingInvitationsResponse",
        "kind": "LinkedField",
        "name": "pendingInvitations",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "TeamMembersTabPendingInvitationsFragment"
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "PendingInvitationsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "PendingInvitationsResponse",
        "kind": "LinkedField",
        "name": "pendingInvitations",
        "plural": false,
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
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "dde6f2545a996b63283ed7ff4de716a0",
    "id": null,
    "metadata": {},
    "name": "PendingInvitationsQuery",
    "operationKind": "query",
    "text": "query PendingInvitationsQuery(\n  $orgId: OrganizationId!\n) {\n  pendingInvitations(orgId: $orgId) {\n    ...TeamMembersTabPendingInvitationsFragment\n  }\n}\n\nfragment TeamMembersTabPendingInvitationsFragment on PendingInvitationsResponse {\n  invitations {\n    id\n    email\n    firstName\n    lastName\n    role {\n      name\n    }\n    status\n  }\n}\n"
  }
};
})();

(node as any).hash = "d806952262c718203994d9c26cf5aa6f";

export default node;

import { Email } from "@fountain/common/src/Email";
import { TemplateId, templates } from "@fountain/drizzle/src/database/schema";
import { OrganizationId } from "@fountain/drizzle/src/organization/database/schema";
import { UserId } from "@fountain/drizzle/src/user/database/schema";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { Operation } from "@fountain/protocol-sdk/src/types/Operation";

export type TemplateMapper = {
  chainId: ChainId;
  id: TemplateId;
  to: Address;
  value: string;
  data: string;
  operation: Operation;
  name: string;
  createdAt: Date;
  createdBy: CreatedBy;
  organizationId: OrganizationId;
};

interface CreatedBy {
  id: UserId;
  firstName: string;
  lastName: string;
  email: Email;
  createdAt: Date;
}

export const mapTemplate = ({
  template,
  createdBy,
}: {
  template: typeof templates.$inferSelect;
  createdBy: CreatedBy;
}): TemplateMapper => {
  return {
    chainId: template.chainId,
    id: template.id,
    to: template.to,
    value: template.value,
    data: template.data,
    operation: template.operation,
    name: template.name,
    createdAt: template.createdAt,
    organizationId: template.organizationId,
    createdBy,
  };
};

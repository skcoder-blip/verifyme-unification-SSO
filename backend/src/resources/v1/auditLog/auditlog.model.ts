import mongoose, {
  Document,
  model,
  Model,
  PopulatedDoc,
  Schema,
} from 'mongoose';
import { COLLECTIONS_NAMES } from '../common';
import { IOrganization } from '../organization/organization.model';
import { IUser } from '../user/user.model';
import paginate from 'mongoose-paginate-v2';

interface IAuditLog {
  actionType:
    | 'CREATE'
    | 'UPDATE'
    | 'DELETE'
    | 'SUBMITTED'
    | 'MARKED FOR REVIEW'
    | 'RESTORE'
    | 'ADD'
    | 'RESET PASSWORD'
    | 'ASSIGNED'
    | 'UNASSIGNED'
    | 'TIMEOUT'
    | 'OTHER';
  timestamp: Date;
  user: PopulatedDoc<IUser>;
  organizationIds?: PopulatedDoc<IOrganization>;
  entityType: string;
  entityIds?: Array<string>;
  meta: Record<string, unknown>;
}

interface IAuditLogModel extends Model<IAuditLog, Record<string, never>> {}

interface IAuditLogDoc extends IAuditLog, Document {}

const auditLogSchema = new Schema<IAuditLogDoc, IAuditLogModel>(
  {
    actionType: {
      type: String,
      enum: [
        'CREATE',
        'UPDATE',
        'DELETE',
        'SUBMITTED',
        'RESET PASSWORD',
        'RESTORE',
        'MARKED FOR REVIEW',
        'ADD',
        'ASSIGNED',
        'UNASSIGNED',
        'TIMEOUT',
        'OTHER',
      ],
      required: true,
    },
    timestamp: {
      type: Date,
      required: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: COLLECTIONS_NAMES.USER,
    },
    organizationIds: [
      {
        type: Schema.Types.ObjectId,
        ref: COLLECTIONS_NAMES.ORGANIZATION,
        default: [],
      },
    ],
    entityType: {
      type: String,
      required: true,
      index: true,
    },
    entityIds: [
      {
        type: String,
      },
    ],
    meta: {
      type: Object,
      default: {},
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

auditLogSchema.plugin(paginate);

const AuditLog = model<IAuditLogDoc, mongoose.PaginateModel<IAuditLogDoc>>(
  COLLECTIONS_NAMES.AUDITLOG,
  auditLogSchema
);

export { AuditLog, IAuditLogDoc, IAuditLog };

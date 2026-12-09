import 'dotenv/config';
import { actorContext } from '../actor';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client';
if (!process.env['DATABASE_URL'])
  throw new Error('DATABASE_URL manquante : configurez le fichier .env avant de démarrer.');
export const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env['DATABASE_URL'], max: 10 }),
}).$extends({
  query: {
    $allModels: {
      async $allOperations({ model, operation, args, query }) {
        const actor = actorContext.getStore();
        if (
          actor &&
          ['TaskList', 'TaskSection', 'Task', 'Category'].includes(model) &&
          ['create', 'update', 'updateMany'].includes(operation)
        ) {
          const data = (args as { data: Record<string, unknown> }).data;
          if (operation === 'create' && !('createdBy' in data))
            Object.assign(data, { createdBy: actor.login, createdById: actor.id });
          Object.assign(data, { updatedBy: actor.login, updatedById: actor.id });
        }
        return query(args);
      },
    },
  },
});

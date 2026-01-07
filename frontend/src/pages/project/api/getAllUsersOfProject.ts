import { getUserApi } from '../../users/api/getUserApi';

export const getAllUsersOfProject = async ({
  projectId,
}: {
  projectId: string;
}) => {
  const limit = 10;
  const response = await getUserApi({
    pageNumber: 1,
    limit,
    orgIds: projectId,
  });

  const totalUsers = response.totalDocs;

  const numberOfQueries = Math.ceil(totalUsers / limit);

  const AllUsers = [];

  for (let i = 0; i < numberOfQueries; i++) {
    const result = await getUserApi({
      pageNumber: i + 1,
      limit,
      orgIds: projectId,
    });
    AllUsers.push(result.docs);
  }

  return AllUsers;
};

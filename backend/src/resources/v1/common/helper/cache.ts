import * as redis from '../../../../helpers/redis';


export const getLiveUsersFromCache = async ()=>{
    const projectIdWithUserId: Record<string, string[]> = {};
    const getUserAssignedAnyOtherFile = await redis.getKeyandValue('viewing_*');

    getUserAssignedAnyOtherFile.forEach((viewFileWithProjectId) =>{
        const projectId = viewFileWithProjectId.key.split('_')[2];
        projectIdWithUserId[projectId] = [];
        if(viewFileWithProjectId.value)
            projectIdWithUserId[projectId].push(viewFileWithProjectId.value.toString());
    })

    return projectIdWithUserId;
}

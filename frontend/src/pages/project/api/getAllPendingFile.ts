import { axiosPrivate } from '../../../lib/axios';
//http://localhost:5050/verifyme-api/v1/projects/get-pending-files/68f86d9825cedd9687e99bfa/pending
export const getAllPendingFiles = async (projectId: string) => {
    try {
        const response = await axiosPrivate.get(
            `/files/get-pending-files/${projectId}/pending`
        );
       
       //@ts-ignore
        return response[0].docs;
    } catch (error) {
        
        throw error;
    }
};

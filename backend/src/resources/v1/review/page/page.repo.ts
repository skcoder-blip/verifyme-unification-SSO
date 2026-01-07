import { IPage, Page } from "./page.model";

const pageCreate = async(page:IPage) => (
    await Page.create(page)
)

const pageGet = async(pageId:string) => (
    await Page.findOne({_id:pageId})
)

const pageGetByDocumentId = async(documentId:string,fileId: string) =>(
    await Page.find({docId: documentId,fileId:fileId}).sort({display_order: 1})
)

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const pagesUpdate = async(pages: any) => {
    try{
        for (const page of pages) {
            await Page.findByIdAndUpdate(
                page.id,
                { $set: {
                    rotation_deg: page.rotation_deg,
                    docId: page.docId,
                    fileId: page.fileId,
                    display_order: page.display_order,
                    page_edit_history: page.page_edit_history
                } },
                { new: true } 
            );
        }
    }catch(err){
        console.log(err);
        throw new Error("Page Updated Query Error");
    }
}

const getPagesWithDocId = async (docId: string) =>
  await Page.find({ docId: docId })
    .select({
      pageNumber: 1,
      display_order: 1,
    })
    .exec();



export {
  pageCreate,
  pageGet,
  pageGetByDocumentId,
  pagesUpdate,
  getPagesWithDocId,
};
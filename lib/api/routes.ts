export const clientApiRoutes = {
  embedPdfs: () => "/api/pdfs/embed",
  // id is the course_id
  listPdfs: (id: string) => "/api/pdfs/list?id=" + id,
  // id is the pdf id (id of pdf table)
  listPresetQuestions: (id: string) => "/api/pdfs/listQuestions?id=" + id,
  // id is the pdf id
  deletePdf: (id: string) => "/api/pdfs/delete?id=" + id,
};

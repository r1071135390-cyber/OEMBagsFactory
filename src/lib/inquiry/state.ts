export type InquiryFormState = {
  status: "idle" | "success" | "error";
  message: string;
  reference?: string;
};

export const initialInquiryState: InquiryFormState = {
  status: "idle",
  message: "",
};

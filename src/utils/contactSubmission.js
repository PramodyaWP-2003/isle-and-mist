
import {
  submitInquiry,
} from "../services/inquiryService";

export async function submitContactInquiry(
  formData
) {
  return submitInquiry(formData);
}

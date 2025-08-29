import * as Yup from "yup";

const eventFormSchema = Yup.object().shape({
  eventTypeId: Yup.number()
    .typeError("Event Type ID must be a number")
    .required("Event Type ID is required"),
  name: Yup.string()
    .min(2, "Name must be at least 2 characters")
    .max(255, "Name must be less than 255 characters")
    .required("Name is required"),
  summary: Yup.string()
    .min(2, "Summary must be at least 2 characters")
    .max(255, "Summary must be less than 255 characters")
    .required("Summary is required"),
  shortDescription: Yup.string()
    .min(2, "Description must be at least 2 characters")
    .max(4000, "Description must be less than 4000 characters")
    .required("Description is required"),
  venueId: Yup.number()
    .typeError("Venue ID must be a number")
    .required("Venue ID is required"),
  eventStatusId: Yup.number()
    .typeError("Event Status ID must be a number")
    .required("Event Status ID is required"),
  externalSiteUrl: Yup.string()
    .url("Must be a valid URL")
    .nullable(),
  isFree: Yup.boolean().required("Is Free is required"),
  dateStart: Yup.date()
    .required("Start date is required")
    .typeError("Start date must be a valid date"),
  dateEnd: Yup.date()
    .required("End date is required")
    .typeError("End date must be a valid date")
    .min(Yup.ref("dateStart"), "End Date must be after start date"),
});

export default eventFormSchema;

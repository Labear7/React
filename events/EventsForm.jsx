import React, { useEffect, useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import debug from "sabio-debug";
import PropTypes from "prop-types";
import toastr from "toastr";
import lookUpService from "services/lookUpService";
import { mapLookUpItem } from "helpers/utils";
import eventFormSchema from "./eventSchema";
import "./eventsform.css";
import FileUpload from "components/files/FileUpload";
import eventsService from "services/eventsService";
import venuesService from "services/venuesService";

function EventsForm(props) {
  const _logger = debug.extend("EventsForm");

  const { setEventsArray } = props;

  const [state, setState] = useState({
    formData: {
      id: null,
      name: "",
      shortDescription: "",
      summary: "",
      eventTypeId: null,
      imageId: null,
      eventStatusId: null,
      venueId: null,
      externalSiteUrl: "",
      isFree: false,
      dateStart: "",
      dateEnd: "",
    },
  });

  _logger(setEventsArray, "setEventsArray");

  const [eventTypelookupData, setEventTypelookupData] = useState({
    eventTypeData: [],
    eventTypeMapped: [],
  });
  const [eventStatuslookupData, setEventStatuslookupData] = useState({
    eventStatsData: [],
    eventStatusMapped: [],
  });
  const [venueslookupData, setVenueslookupData] = useState({
    venuesData: [],
    venuesMapped: [],
  });

  useEffect(() => {
    const eventTypesSuccess = (response) => {
      _logger(response.item.eventTypes, "LookUp success");
      let eventTypeData = response.item.eventTypes;

      setEventTypelookupData((prevState) => {
        const newState = { ...prevState };
        newState.eventTypeData = eventTypeData;
        newState.eventTypeMapped = eventTypeData.map(mapLookUpItem);
        return newState;
      });
    };

    const eventStatusSuccess = (response) => {
      _logger(response.item.eventStatus, "LookUp success");
      let eventStatusData = response.item.eventStatus;
      setEventStatuslookupData((prevState) => {
        const newState = { ...prevState };
        newState.eventStatsData = eventStatusData;
        newState.eventStatusMapped = eventStatusData.map(mapLookUpItem);
        return newState;
      });
    };

    const venuesSuccess = (response) => {
      let venuesData = response.item.pagedItems.map((data) => ({
        id: data.id,
        name: data.name,
      }));
      setVenueslookupData((prevState) => {
        const newState = { ...prevState };
        newState.venuesData = venuesData;
        newState.venuesMapped = venuesData.map(mapLookUpItem);
        return newState;
      });
    };

    const venuesError = (error) => {
      toastr.error("Venues error");
      _logger(error, "error");
    };

    venuesService
      .GetAllPaginated(0, 100)
      .then(venuesSuccess)
      .catch(venuesError);

    lookUpService
      .LookUp(["EventTypes"])
      .then(eventTypesSuccess)
      .catch(eventTypesError);

    lookUpService
      .LookUp(["EventStatus"])
      .then(eventStatusSuccess)
      .catch(eventStatusError);
  }, []);

  const eventTypesError = (error) => {
    toastr.error("Event Type error", error);
    _logger(error, "LookUp Error");
  };

  const eventStatusError = (error) => {
    toastr.error("Event Status error", error);
    _logger(error, "LookUp Error");
  };

  useEffect(() => {
    if (props.data && props.data.title) {
      setState({
        title: props.data.title,
        formData: {
          id: props.data.formData.id,
          name: props.data.formData.name,
          shortDescription: props.data.formData.shortDescription,
          summary: props.data.formData.summary,
          eventTypeId: props.data.formData.eventTypeId,
          eventStatusId: props.data.formData.eventStatusId,
          venueId: props.data.formData.venueId,
          imageId: props.data.formData.imageId,
          externalSiteUrl: props.data.formData.externalSiteUrl,
          isFree: props.data.formData.isFree,
          dateStart: props.data.formData.dateStart,
          dateEnd: props.data.formData.dateEnd,
        },
      });
    }
  }, [props.data]);

  const addEvent = (values) => {
    _logger("Adding new event...");
    eventsService.addEvent(values).then(onSuccessAdd).catch(onErrorAdd);
  };

  const updateEvent = (values) => {
    const eventId = props.data.formData.id;
    eventsService
      .updateEvent(eventId, values)
      .then((response) => {
        onSuccessUpdate(response);
        setEventsArray((prevEvents) => {
          const updatedEventsList = prevEvents.eventsList.map((event) =>
            event.id === eventId ? values : event
          );
          return {
            ...prevEvents,
            eventsList: updatedEventsList,
          };
        });
      })
      .catch((error) => {
        onErrorUpdate(error);
      });
  };

  _logger(props.data.formData.id);

  const handleFileUploadComplete = (uploadResponse) => {
    _logger("File uploaded successfully:", uploadResponse.items[0].id);
    setState((prevState) => ({
      ...prevState,
      formData: {
        ...prevState.formData,
        imageId: parseInt(uploadResponse.items[0].id, 10),
      },
    }));
  };

  const handleFileUploadError = (error) => {
    toastr.error("File upload failed");
    _logger(error, "File upload error");
  };

  const handleSubmitForm = (values) => {
    if (props.data && props.data.formData && props.data.formData.id) {
      const updatedEvent = {
        id: props.data.formData.id,
        ...values,
      };
      updateEvent(updatedEvent);
      _logger(updatedEvent, "Updating event");
    } else {
      addEvent(values);
    }
  };

  const onSuccessAdd = (response) => {
    toastr.success("Added!");
    _logger(response, "Event Added");
  };

  const onErrorAdd = (error) => {
    toastr.error("Error adding!");
    _logger(error, "Something went wrong");
  };

  const onSuccessUpdate = (response) => {
    toastr.success("Updated!");
    _logger(response, "Event updated");
  };

  const onErrorUpdate = (error) => {
    toastr.error("Error updating!");
    _logger(error, "Something went wrong");
  };

  return (
    <>
      <div className="card" id="events-card-model">
        <div className="card-title" id="events-header">
          <h1> {state.title} an Event </h1>
        </div>
        <div className="row">
          <div className="col-md-12">
            <Formik
              enableReinitialize={true}
              initialValues={state.formData}
              onSubmit={handleSubmitForm}
              validationSchema={eventFormSchema}
            >
              <Form>
                <div className="form-group text-center" id="events-form-group">
                  <label htmlFor="imageId"> Add an image for your event</label>
                  <FileUpload
                    className="col-12"
                    uploadComplete={handleFileUploadComplete}
                    uploadError={handleFileUploadError}
                  />
                </div>
                <div className="form-group" id="events-form-group">
                  <label htmlFor="name"> Name </label>
                  <Field className="col-12" type="text" name="name" />
                  <ErrorMessage
                    name="name"
                    component="div"
                    className="has-error"
                    id="events-error"
                  />
                </div>
                <div className="form-group" id="events-form-group">
                  <label htmlFor="shortDescription" className="col-md-6">
                    {" "}
                    Short Description{" "}
                  </label>
                  <Field
                    className="col-12 events-input"
                    type="text"
                    name="shortDescription"
                  />
                  <ErrorMessage
                    name="shortDescription"
                    component="div"
                    className="has-error"
                    id="events-error"
                  />
                </div>

                <div className="form-group" id="events-form-group">
                  <label htmlFor="summary"> Summary </label>
                  <Field type="text" className="col-12" name="summary" />
                  <ErrorMessage
                    name="summary"
                    component="div"
                    className="has-error"
                    id="events-error"
                  />
                </div>
                <div className="form-group" id="events-form-group">
                  <label htmlFor="eventTypeId">Event Type</label>
                  <Field as="select" className="col-12" name="eventTypeId">
                    <option value="">Select</option>
                    {eventTypelookupData.eventTypeMapped}
                  </Field>
                  <ErrorMessage
                    name="eventTypeId"
                    component="div"
                    className="has-error"
                    id="events-error"
                  />
                </div>

                <div className="form-group" id="events-form-group">
                  <label htmlFor="eventStatusId">Event Status</label>
                  <Field as="select" className="col-12" name="eventStatusId">
                    <option value="">Select</option>
                    {eventStatuslookupData.eventStatusMapped}
                  </Field>
                  <ErrorMessage
                    name="eventStatusId"
                    component="div"
                    className="has-error"
                    id="events-error"
                  />
                </div>

                <div className="form-group" id="events-form-group">
                  <label htmlFor="venueId">Venue</label>
                  <Field as="select" className="col-12" name="venueId">
                    <option value="">Select</option>
                    {venueslookupData.venuesMapped}
                  </Field>
                  <ErrorMessage
                    name="venueId"
                    component="div"
                    className="has-error"
                    id="events-error"
                  />
                </div>

                <div className="form-group" id="events-form-group">
                  <label htmlFor="isFree">Free Event</label>
                  <Field
                    type="checkbox"
                    className="m-3"
                    id="events-input"
                    name="isFree"
                  />
                  <ErrorMessage
                    name="isFree"
                    component="div"
                    className="has-error"
                    id="events-error"
                  />
                </div>

                <div className="form-group" id="events-form-group">
                  <label htmlFor="dateStart">Start Date</label>
                  <Field
                    type="date"
                    className="col-12"
                    id="events-input"
                    name="dateStart"
                  />
                  <ErrorMessage
                    name="dateStart"
                    component="div"
                    className="has-error"
                    id="events-error"
                  />
                </div>

                <div className="form-group" id="events-form-group">
                  <label htmlFor="dateEnd">End Date</label>
                  <Field
                    type="date"
                    className="col-12"
                    id="events-input"
                    name="dateEnd"
                  />
                  <ErrorMessage
                    name="dateEnd"
                    component="div"
                    className="has-error"
                    id="events-error"
                  />
                </div>
                <div className="buttons-container" id="events-btn-container">
                  <button type="submit" className="btn" id="events-btns">
                    Submit
                  </button>
                </div>
              </Form>
            </Formik>
          </div>
        </div>
      </div>
    </>
  );
}
EventsForm.propTypes = {
  data: PropTypes.shape({
    title: PropTypes.string,
    formData: PropTypes.shape({
      id: PropTypes.number,
      name: PropTypes.string,
      shortDescription: PropTypes.string,
      summary: PropTypes.string,
      eventTypeId: PropTypes.number,
      imageId: PropTypes.number,
      eventStatusId: PropTypes.number,
      venueId: PropTypes.number,
      externalSiteUrl: PropTypes.string,
      isFree: PropTypes.bool,
      dateStart: PropTypes.string,
      dateEnd: PropTypes.string,
    }),
  }),
  setEventsArray: PropTypes.func.isRequired,
};

export default EventsForm;

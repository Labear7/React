import React, { useState, useEffect } from "react";
import debug from "sabio-debug";
import eventsService from "services/eventsService";
import toastr from "toastr";
import EventCard from "./EventCard";
import EventsForm from "./EventsForm";
import Modal from "react-bootstrap/Modal";
import { useNavigate } from "react-router-dom";
import "./eventlist.css";

const _logger = debug.extend("EventLists");

function EventsLists() {
  const [eventsArray, setEventsArray] = useState({
    eventsList: [],
    eventsComponents: [],
  });

  const [paginateData, setPaginateData] = useState({
    currentPage: 1,
    totalPages: 1,
  });

  const [show, setShow] = useState(false);
  const [data, setData] = useState({
    title: "",
    formData: {
      id: null,
      eventTypeId: null,
      name: "",
      summary: "",
      shortDescription: "",
      venueId: null,
      eventStatusId: null,
      imageId: null,
      externalSiteUrl: "",
      isFree: false,
      dateStart: "",
      dateEnd: "",
    },
  });

  const navigate = useNavigate();

  useEffect(() => {
    _logger("Firing useEffect for Events");
    getEvents(paginateData.currentPage);
  }, [paginateData.currentPage]);

  const getEvents = (page) => {
    const index = page - 1;
    const pageSize = 8;
    eventsService
      .getEvents(index, pageSize)
      .then(onGetEventsSuccess)
      .catch(onGetEventsError);
  };

  const onGetEventsSuccess = (data) => {
    _logger(data.item.pagedItems, "dataitem");

    const pagedItems = data.item.pagedItems;
    const totalItems = data.item.totalCount;
    const totalPages = Math.ceil(totalItems / 8);

    _logger(pagedItems, "pagedItems");

    setEventsArray((prevState) => ({
      ...prevState,
      eventsList: pagedItems,
      eventsComponents: pagedItems.map(mapEvents),
    }));

    setPaginateData((prevState) => ({
      ...prevState,
      totalPages: totalPages,
    }));
  };

  const onGetEventsError = (error) => {
    _logger(error);
    toastr.error("Error locating Event");
  };

  const mapEvents = (event) => (
    <EventCard
      key={`ListA-${event.id}`}
      event={event}
      onDeleteButtonClicked={onDeleteButtonClicked}
      onEditButtonClicked={updateFormModal}
    />
  );

  const handlePageChange = (page) => {
    setPaginateData((prevState) => ({
      ...prevState,
      currentPage: page,
    }));
  };

  const previousPage = () => {
    handlePageChange(paginateData.currentPage - 1);
  };

  const nextPage = () => {
    handlePageChange(paginateData.currentPage + 1);
  };

  const onDeleteButtonClicked = (id) => {
    eventsService
      .deleteEvent(id)
      .then(() => {
        setEventsArray((prevEvents) => ({
          ...prevEvents,
          eventsList: prevEvents.eventsList.filter((event) => event.id !== id),
          eventsComponents: prevEvents.eventsComponents.filter(
            (event) => event.key !== `ListA-${id}`
          ),
        }));
        toastr.success("Event deleted successfully");
      })
      .catch(() => {
        toastr.error("Error deleting event");
      });
  };

  const hideModal = () => {
    setShow(false);
  };

  const addFormModal = () => {
    setData({
      title: "Add",
      formData: {
        eventTypeId: null,
        name: "",
        summary: "",
        shortDescription: "",
        venueId: null,
        eventStatusId: null,
        imageId: null,
        externalSiteUrl: "",
        isFree: false,
        dateStart: "",
        dateEnd: "",
      },
    });
    setShow(true);
  };

  const updateFormModal = (event) => {
    setData({
      title: "Update",
      formData: {
        id: event.id,
        eventTypeId: event.eventTypeId ?? 0,
        name: event.name ?? "",
        summary: event.summary ?? "",
        shortDescription: event.shortDescription ?? "",
        venueId: event.venueId ?? 0,
        eventStatusId: event.eventStatusId ?? 0,
        imageId: event.imageId ?? 0,
        externalSiteUrl: event.externalSiteUrl ?? "",
        isFree: event.isFree ?? false,
        dateStart: event.dateStart ?? "",
        dateEnd: event.dateEnd ?? "",
      },
    });

    setShow(true);
  };

  const cancelBtn = () => {
    navigate("/");
  };

  return (
    <div className="main-events-list-container">
      <div className="container rounded bg-transparent">
        <div className="row">
          <div className="card" id="events-card-homepage">
            <div className="card-title" id="events-header">
              <h1>Welcome to the Events Page</h1>
            </div>
            <button
              type="button"
              className="add-an-evt-btn btn btn-primary"
              id="events-btns"
              onClick={addFormModal}
            >
              Add an Event
            </button>
            <button
              type="button"
              className="back-home-btn btn btn-primary"
              id="events-btns"
              onClick={cancelBtn}
            >
              Back Home
            </button>
          </div>

          <div className="justify-content-center d-flex flex-wrap grid gap-2 col-12">
            {eventsArray.eventsComponents}
          </div>
          <div className="evt-pagination text-center">
            <button
              type="button"
              className="evt-pagination-btn btn btn-primary"
              onClick={previousPage}
              disabled={paginateData.currentPage === 1}
            >
              Previous
            </button>
            <span className="evt-pages-number">
              {paginateData.currentPage} of {paginateData.totalPages}
            </span>
            <button
              type="button"
              className="evt-pagination-btn btn btn-primary"
              onClick={nextPage}
              disabled={paginateData.currentPage === paginateData.totalPages}
            >
              Next
            </button>
          </div>
        </div>
      </div>
      <Modal show={show} onHide={hideModal}>
        <EventsForm data={data} setEventsArray={setEventsArray} />
      </Modal>
    </div>
  );
}

export default EventsLists;

import axios from "axios";
import {
  onGlobalError,
  onGlobalSuccess,
  API_HOST_PREFIX,
} from "../../services/serviceHelpers";

let faqFormService = {endpoint:`${API_HOST_PREFIX}/api/faqs`};


const addFaq = (payload) => {
  const config = {
    method: "POST",
    url: faqFormService.endpoint,
    data: payload,
    withCredentials: true,
    crossdomain: true,
    headers: { "Content-Type": "application/json" },
  };

  return axios(config).then(onGlobalSuccess).catch(onGlobalError);
};

const getAllFaq = () => {
  const config = {
    method: "GET",
    url: faqFormService.endpoint,
    withCredentials: true,
    crossdomain: true,
    headers: { "Content-Type": "application/json" },
  };

  return axios(config).then(onGlobalSuccess).catch(onGlobalError);
};

const deleteFaq = (id) => {
  const config = {
    method: "DELETE",
    url: `${faqFormService.endpoint}/${id}`,
    withCredentials: true,
    crossdomain: true,
    headers: { "Content-Type": "application/json" },
  };

  return axios(config).then(onGlobalSuccess).catch(onGlobalError);
};

const updateFaq = (payload, id) => {
  const config = {
    method: "PUT",
    url: `${faqFormService.endpoint}/${id}`,
    data: payload,
    withCredentials: true,
    crossdomain: true,
    headers: { "Content-Type": "application/json" },
  };

  return axios(config).then(onGlobalSuccess).catch(onGlobalError);
};






export {addFaq, getAllFaq, deleteFaq, updateFaq};

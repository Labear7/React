import axios from "axios";
import {onGlobalSuccess,
        onGlobalError,
        API_HOST_PREFIX,} from "services/serviceHelpers";

let FAQsService = {
  endpoint: `${API_HOST_PREFIX}/api/faqs`
};
    
FAQsService.getFAQs = () => {
  const config = {
    method: "GET",
    url: FAQsService.endpoint,
    withCredentials: false,
    crossdomain: true,
    headers: { "Content-Type": "application/json" },
  };

  return axios(config).then(onGlobalSuccess).catch(onGlobalError);
};

export default FAQsService;
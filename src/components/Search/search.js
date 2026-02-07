/* 
 * Copyright (c) 2023-25 Zendalona
 * This software is licensed under the GPL-3.0 License.
 * See the LICENSE file in the root directory for more information.
  */
import { performSearch, removeResults } from "../../services/do-search.js";
import { showPlaceDetails } from "../../services/fetch-place.js";
import { addToSearchHistory } from "../../services/search-history.js";
import { removeHistoryDropdown } from "./history-ui.js";


export function onSubmitonMainSearchBar() { //for search bar in main page, run this function when enter key is pressed
  removeResults();
  removeHistoryDropdown();
  performSearch(document.getElementById("search-input"), "") //search for the input value
    .then((result) => {//if search is successful, show the results
      addToSearchHistory(result); // Save to search history
      showPlaceDetails(result)//clicking on the result will show the details of the place
    })
    .catch((error) => {
      console.error("Error fetching search results:", error);
    });
}




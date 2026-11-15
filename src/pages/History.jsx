import { useState } from "react";
import { HistoryForm } from "../components/HistoryForm.jsx";
import { Title } from "../components/Title.jsx";

function History() {
  const [domain, setDomain] = useState("");
  return (
    <>
      <div className="body" /*container with title, history form and footer*/>
        <Title>History</Title>
        <HistoryForm></HistoryForm>
      </div>
    </>
  );
}

export default History;
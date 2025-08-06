import { useState, useMemo } from "react";
import "./sidebar.css";

const SidebarItem = ({ item, onDragStart, searchTerm, isChild = false }) => {
  const [isManuallyToggled, setIsManuallyToggled] = useState(false);

  const matchesSearch = (text) =>
    text.toLowerCase().includes(searchTerm.toLowerCase());

  // Recursively check if item or any descendant matches the search term
  const hasMatchingDescendant = (item) => {
    if (matchesSearch(item.label)) return true;

    const childMatch =
      item.children &&
      Object.entries(item.children).some(([key, child]) =>
        hasMatchingDescendant({ label: key, ...child })
      );

    const methodMatch =
      item.methods &&
      Object.entries(item.methods).some(([_, method]) =>
        matchesSearch(method.label)
      );

    return childMatch || methodMatch;
  };

  const isMatch = hasMatchingDescendant(item);

  const filteredChildren = item.children
    ? Object.entries(item.children).filter(([key, child]) =>
        !searchTerm || hasMatchingDescendant({ label: key, ...child })
      )
    : [];

  const filteredMethods = item.methods
    ? Object.entries(item.methods).filter(([_, method]) =>
        matchesSearch(method.label)
      )
    : [];

  // Must define hooks before any return
  const isCollapsed = useMemo(() => {
    if (searchTerm) return false; // Auto-expand during search
    return !isManuallyToggled; // Manual toggle otherwise
  }, [searchTerm, isManuallyToggled]);

  if (searchTerm && !isMatch) {
    return null;
  }

  return (
    <div className="sidebar-item">
      <button
        className={`function-button ${item.children || item.methods ? `${isChild ? "nested-parent-button" : "function-group"}${!isCollapsed ? " expanded" : ""}`: "function-child"
        }`}
        onClick={() => setIsManuallyToggled((prev) => !prev)}
      >
        {item.children || item.methods ? (isCollapsed ? "▶" : "▼") : null}
        {item.label}
      </button>

      {!isCollapsed && filteredChildren.length > 0 && (
        <div className="sidebar-children">
          {filteredChildren.map(([key, child]) => (
            <SidebarItem
              key={key}
              item={{ label: key, ...child }}
              onDragStart={onDragStart}
              searchTerm={searchTerm}
              isChild={true}
            />
          ))}
        </div>
      )}

      {!isCollapsed && filteredMethods.length > 0 && (
        <div className="sidebar-methods">
          {filteredMethods.map(([key, method]) => (
            <button
              key={key}
              className="function-button function-child"
              draggable
              onDragStart={(event) => onDragStart(event, method)}
            >
              {method.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const Sidebar = ({ onDragStart, functionListCall, isVisible }) => {
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <div className="sidebar-container">
      {isVisible && (
        <div className="sidebar">
          {/* Search Bar */}
          <input
            type="text"
            placeholder="Search functions..."
            className="sidebar-search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          {/* Static Buttons */}
          <div className="static-buttons-wrapper">
          {[
            { id: "input", label: "Input", func: "input" },
            { id: "imageinput", label: "Image Input", func: "imageinput" },
            { id: "modelinput", label: "Model Input", func: "modelinput" },
            { id: "roiinput", label: "ROI Input", func: "roiinput" },
            { id: "result", label: "Result", func: "result" },
            { id:"camerainput", label :"Camera Input", func:"camerainput"}
          ].map((item) => ( 
            <button
              key={item.id}
              className={`function-button static-button ${item.id === "result" ? "result-button" : ""}`}
              draggable
              onDragStart={(e) => onDragStart(e, item)}
            >
              {item.label}
            </button>
          ))}
          </div>

          {/* Function List */}
          <div className="function-list">
            {Object.entries(functionListCall).map(([key, item]) => (
              <SidebarItem
                key={key}
                item={{ label: key, ...item }}
                onDragStart={onDragStart}
                searchTerm={searchTerm}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;

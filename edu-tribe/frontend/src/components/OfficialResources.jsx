
import { useState } from "react";
import {
  ExternalLink,
  Search,
  BookOpen
} from "lucide-react";

import officialResources from "../data/officialResources";

export default function OfficialResources() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");

  const categories = [
    "All",
    ...new Set(officialResources.map((item) => item.category))
  ];

  const filteredResources = officialResources.filter((item) => {
    const matchesCategory =
      selectedCategory === "All" ||
      item.category === selectedCategory;

    const searchText = search.toLowerCase();

    const matchesSearch =
      item.title.toLowerCase().includes(searchText) ||
      item.level.toLowerCase().includes(searchText) ||
      item.description.toLowerCase().includes(searchText);

    return matchesCategory && matchesSearch;
  });

  return (
    <section className="official-resources-section">
      <div className="official-resources-heading">
        <div>
          <h2>Official Learning Resources</h2>
          <p>
            Explore textbooks, syllabus and free learning resources
            from official education websites.
          </p>
        </div>

        <span className="resource-count">
          {filteredResources.length} Resources
        </span>
      </div>

      <div className="resource-search">
        <Search size={18} />
        <input
          type="text"
          placeholder="Search class, subject, exam or course..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="resource-category-filters">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            className={
              selectedCategory === category ? "active" : ""
            }
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="official-resource-grid">
        {filteredResources.map((resource, index) => (
          <article
            className="official-resource-card"
            key={`${resource.category}-${resource.title}-${index}`}
          >
            <div className="resource-icon">
              <BookOpen size={22} />
            </div>

            <span className="resource-category-label">
              {resource.category}
            </span>

            <h3>{resource.title}</h3>

            <p className="resource-level">
              {resource.level}
            </p>

            <p className="resource-description">
              {resource.description}
            </p>

            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="resource-open-link"
            >
              Open Resource
              <ExternalLink size={16} />
            </a>
          </article>
        ))}
      </div>

      {filteredResources.length === 0 && (
        <div className="resource-empty">
          No resources found. Try another search.
        </div>
      )}

      <p className="resource-disclaimer">
        Resources open on their respective official websites.
        Availability and syllabus updates are controlled by the
        respective education boards and organisations.
      </p>
    </section>
  );
}

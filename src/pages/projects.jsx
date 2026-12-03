import Layouts from "@layouts/Layouts";
import Link from "next/link";

import { getProjectsData } from "@library/projects";

import PageBanner from "@components/PageBanner";
import Seo from "@components/Seo";

const Portfolio = (props) => {
  return (
    <Layouts>
      <Seo
        title="Construction Projects in Karachi"
        description="View the residential, commercial, and civil construction project portfolio of Wajid Iqbal & Engineering in Karachi."
        path="/projects"
      />
      <PageBanner pageTitle={"Our Projects"} pageDesc={"Selected residential, commercial, and civil projects in Karachi."} />

      {/* Our Project One Start */}
      <section className="gap no-top project-completed our-projects-one">
        {props.projects.map((item, key) => (
        <div key={`projects-item-${key}`} className="prj-post">
          <div className="container">
            <div className="row align-items-center">
              <div className="col-lg-6">
                <div className="proj-data">
                  <h3><Link href={`/projects/${item.id}`}>{item.title}</Link></h3>
                  <p>{item.short}</p>
                  <div className="loc-date">
                    <div>
                      <span>LOCATION:</span>
                      <span>{item.location}</span>
                    </div>
                    <div>
                      <span>PROJECT TYPE:</span>
                      <span>{item.category}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-lg-6">
                <div className="data">
                  <figure>
                    <img src={item.images?.[0]?.url || item.image} alt={`${item.title} project cover`} />
                  </figure>
                </div>
              </div>
            </div>
          </div>
        </div>
        ))}

      </section>
      {/* Our Project One End */}
      
    </Layouts>
  );
};
export default Portfolio;

export async function getServerSideProps() {
  const allProjects = await getProjectsData();

  return {
    props: {
      projects: allProjects
    }
  }
}
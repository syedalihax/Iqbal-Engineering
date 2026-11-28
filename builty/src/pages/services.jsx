import PageBanner from "@components/PageBanner";
import Layouts from "@layouts/Layouts";
import Seo from "@components/Seo";
import Nav from 'react-bootstrap/Nav';
import Tab from 'react-bootstrap/Tab';
import Link from "next/link";

import { getSortedServicesData } from "@library/services";

import CallToActionSection from "@components/sections/CallToAction";
import ServicesSection from "@components/sections/Services";
import CountersSection from "@components/sections/Counters";

const Services = (props) => {
  return (
    <Layouts>
      <Seo
        title="Construction & Engineering Services in Karachi"
        description="Explore residential, commercial, and civil construction services from Wajid Iqbal & Engineering in Karachi."
        path="/services"
      />
      <PageBanner pageTitle={"Services"} pageDesc={"Licensed construction and engineering services in Karachi."} />

      <ServicesSection />

      {/* Construction Services Start */}
      <section className="gap no-top construction-services">
        <div className="container">
          <Tab.Container id="services-tab-content" defaultActiveKey="tab-service-0">
          <div className="row align-items-center">
            <div className="col-lg-4">
              <div className="services-nav">
                <h2>Construction Services</h2>
                <Nav variant="pills" className="nav nav-pills mb-3">
                  <Nav.Item>
                    <Nav.Link eventKey="tab-service-0">Civil Construction</Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="tab-service-1">Residential Construction</Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="tab-service-2">Commercial Construction</Nav.Link>
                  </Nav.Item>
                </Nav>
              </div>
            </div>
            <div className="col-lg-8">
              <Tab.Content>
                <Tab.Pane eventKey="tab-service-0" title="Civil Construction">
                  <figure>
                    <img className="w-100" src="/images/projects/civil-foundation.webp" alt="Civil foundation construction in Karachi" />
                    <figcaption>
                      <h3>Civil Construction</h3>
                      <p>Foundation and civil construction work for residential and commercial projects in Karachi.</p>
                    </figcaption>
                  </figure>
                </Tab.Pane>
                <Tab.Pane eventKey="tab-service-1" title="Residential Construction">
                  <figure>
                    <img className="w-100" src="/images/projects/villa-elevation.webp" alt="Residential construction project in Karachi" />
                    <figcaption>
                      <h3>Residential Construction</h3>
                      <p>House and villa construction with coordinated structural and finishing work.</p>
                    </figcaption>
                  </figure>
                </Tab.Pane>
                <Tab.Pane eventKey="tab-service-2" title="Commercial Construction">
                  <figure>
                    <img className="w-100" src="/images/projects/haval-showroom.webp" alt="Commercial showroom construction project in Karachi" />
                    <figcaption>
                      <h3>Commercial Construction</h3>
                      <p>Construction for commercial spaces such as showrooms, schools, and other facilities.</p>
                    </figcaption>
                  </figure>
                </Tab.Pane>
              </Tab.Content>
            </div>
          </div>
          </Tab.Container>
        </div>
      </section>
      {/* Construction Services End */}

      <CountersSection />

      {/* Service Style Two Start */}
      <section className="gap service-style-two">
        <div className="heading">
          <figure>
            <img src="/images/heading-icon.png" alt="heading-icon" />
          </figure>
          <span>What We Provide</span>
          <h2>Our Services</h2>
        </div>
        <div className="container">
          <div className="row g-0">
            {props.services.map((item, key) => (
            <div key={`services-item-${key}`} className="col-lg-4 col-md-6 col-sm-12" >
              <div className="service-two-box">
                <h3><Link href={`/services/${item.id}`}>{item.title}</Link></h3>
                <p>{item.short}</p>
                <div className="service-two-icon d-flex-all justify-content-start">
                  <img src={item.image} alt={item.title} />
                  <Link href={`/services/${item.id}`}>
                    <i className="fa-solid fa-arrow-up-long"></i>
                  </Link>
                </div>
              </div>
            </div>
            ))}
          </div>
        </div>
      </section>
      {/* Service Style Two End */}
      
      <CallToActionSection />
      
    </Layouts>
  );
};
export default Services;

export async function getStaticProps() {
  const allServices = getSortedServicesData();

  return {
    props: {
      services: allServices
    }
  }
}
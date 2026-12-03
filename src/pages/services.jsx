import PageBanner from "@components/PageBanner";
import Layouts from "@layouts/Layouts";
import Seo from "@components/Seo";
import Nav from 'react-bootstrap/Nav';
import Tab from 'react-bootstrap/Tab';
import Link from "next/link";

import { getServicesData } from "@library/services";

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
      <PageBanner pageTitle={"Services"} pageDesc={"Construction and engineering services in Karachi."} />

      <ServicesSection services={props.services} />

      {props.services.length > 0 && <section className="gap no-top construction-services">
        <div className="container">
          <Tab.Container
            id="services-tab-content"
            defaultActiveKey={props.services.length ? `tab-service-${props.services[0].id}` : ""}
          >
          <div className="row align-items-center">
            <div className="col-lg-4">
              <div className="services-nav">
                <h2>Construction Services</h2>
                <Nav variant="pills" className="nav nav-pills mb-3">
                  {props.services.map((item) => (
                    <Nav.Item key={item.id}>
                      <Nav.Link eventKey={`tab-service-${item.id}`}>{item.title}</Nav.Link>
                    </Nav.Item>
                  ))}
                </Nav>
              </div>
            </div>
            <div className="col-lg-8">
              <Tab.Content>
                {props.services.map((item) => (
                  <Tab.Pane eventKey={`tab-service-${item.id}`} key={item.id}>
                    <figure>
                      <img
                        className="w-100"
                        src={item.gallery?.items?.[0]?.image || item.image}
                        alt={item.title}
                      />
                      <figcaption>
                        <h3>{item.title}</h3>
                        <p>{item.short}</p>
                      </figcaption>
                    </figure>
                  </Tab.Pane>
                ))}
              </Tab.Content>
            </div>
          </div>
          </Tab.Container>
        </div>
      </section>
      }

      <CountersSection />

      {props.services.length > 0 && <section className="gap service-style-two">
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
      }
      
      <CallToActionSection />
      
    </Layouts>
  );
};
export default Services;

export async function getServerSideProps() {
  const allServices = await getServicesData();

  return {
    props: {
      services: allServices
    }
  }
}
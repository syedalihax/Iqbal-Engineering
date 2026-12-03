import React from "react";
import Layouts from "@layouts/Layouts";
import Seo from "@components/Seo";
import HeroSlider from "@components/sliders/Hero";
import ProjectsSlider from "@components/sliders/Projects";

import { getProjectsData } from "@library/projects";
import { getServicesData } from "@library/services";

import AboutSection from "@components/sections/About";
import ServicesSection from "@components/sections/Services";
import CountersSection from "@components/sections/Counters";
import FeaturesSection from "@components/sections/Features";
import RenovationSection from "@components/sections/Renovation";

const Home1 = (props) => {
  return (
    <Layouts transparent>
      <>
        <Seo localBusiness />
        <HeroSlider />
        <ServicesSection services={props.services} />
        <AboutSection />
        <CountersSection />
        <ProjectsSlider projects={props.projects} />
        <FeaturesSection />
        <RenovationSection />
      </>
    </Layouts>
  );
};
export default Home1;

export async function getServerSideProps() {
  const [allProjects, services] = await Promise.all([
    getProjectsData(),
    getServicesData()
  ]);

  return {
    props: {
      projects: allProjects,
      services
    }
  }
}
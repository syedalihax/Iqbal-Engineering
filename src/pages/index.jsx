import React from "react";
import Layouts from "@layouts/Layouts";
import Seo from "@components/Seo";
import HeroSlider from "@components/sliders/Hero";
import ProjectsSlider from "@components/sliders/Projects";

import { getSortedProjectsData } from "@library/projects";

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
        <ServicesSection />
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

export async function getStaticProps() {
  const allProjects = getSortedProjectsData();

  return {
    props: {
      projects: allProjects
    }
  }
}
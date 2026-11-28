import Layouts from "@layouts/Layouts";
import Seo from "@components/Seo";
import PageBanner from "@components/PageBanner";
import CountersSection from "@components/sections/Counters";
import RenovationSection from "@components/sections/Renovation";

const About = () => {
  return (
    <Layouts>
      <Seo
        title="About"
        description="Learn about Wajid Iqbal & Engineering: a licensed Karachi construction business with over 20 years of experience."
        path="/about"
      />
      <PageBanner pageTitle={"About Us"} pageDesc={"Licensed engineering and construction services in Karachi."} />
      
      {/* About-First Start */}
      <section className="gap about-first">
        <div className="container">
          <div className="row">
            <h2>Experienced construction and engineering services in Karachi</h2>
          </div>
        </div>
        <div className="container">
          <div className="row">
            <div className="col-lg-6">
              <div className="who-we-are">
                <div>
                  <h3>Who We Are?</h3>
                  <p>Wajid Iqbal & Engineering has more than 20 years of experience delivering construction and engineering work in Karachi. Our licensed team brings practical expertise to residential, commercial, and civil projects, with a focus on dependable workmanship and clear communication.</p>
                </div>
                <figure>
                  <img className="w-100" src="/images/people/ceo-office.webp" alt="Chief executive officer of Wajid Iqbal & Engineering at his office" />
                </figure>
              </div>
            </div>
            <div className="col-lg-5 offset-lg-1">
              <div className="who-we-are space">
                <div>
                  <h3>What&apos;s in it for me?</h3>
                  <ul>
                    <li><i className="fa-solid fa-circle-dot" /> Licensed engineering and construction work</li>
                    <li><i className="fa-solid fa-circle-dot" /> More than 20 years of industry experience</li>
                    <li><i className="fa-solid fa-circle-dot" /> Residential, commercial, and civil projects</li>
                    <li><i className="fa-solid fa-circle-dot" /> Experienced specialists on the team</li>
                    <li><i className="fa-solid fa-circle-dot" /> Service across Karachi</li>
                  </ul>
                </div>
                <figure>
                  <img className="w-100" src="/images/people/site-planning-team.webp" alt="Construction engineers reviewing building plans at an active construction site" />
                </figure>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* About-First End */}

      <CountersSection />

      {/*About How It Works Start */}
      <section className="gap about-how-it-works light-bg-color">
        <div className="heading">
          <figure>
            <img src="/images/heading-icon.png" alt="Heading Icon" />
          </figure>
          <span>Plan + Control</span>
          <h2>How it Works</h2>
        </div>
        <div className="container">
          <figure style={{"position": "relative", "zIndex": "9"}}>
            <img className="w-100" src="/images/sections/reinforcement-work.webp" alt="Construction worker installing steel reinforcement" />
          </figure>
        </div>
        <div className="container">
          <div className="row g-0">
            <div className="col-lg-3 col-md-6 col-sm-12" >
              <div className="plans">
                <div className="y-box d-flex-all">
                  1.
                </div>
                <h3>Phase Plan</h3>
                <p>We discuss your requirements, site, and project goals before work begins.</p>
              </div>
            </div>
            <div className="col-lg-3 col-md-6 col-sm-12" >
              <div className="plans">
                <div className="y-box d-flex-all">
                  2.
                </div>
                <h3>Design Pull Plan</h3>
                <p>Our team agrees on the project scope, sequence, and practical next steps.</p>
              </div>
            </div>
            <div className="col-lg-3 col-md-6 col-sm-12" >
              <div className="plans">
                <div className="y-box d-flex-all">
                  3.
                </div>
                <h3>Coordinated Layout</h3>
                <p>Work is coordinated with the client and specialists throughout delivery.</p>
              </div>
            </div>
            <div className="col-lg-3 col-md-6 col-sm-12" >
              <div className="plans">
                <div className="y-box d-flex-all">
                  4.
                </div>
                <h3>Quality Control</h3>
                <p>We review workmanship and progress at key stages of the project.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/*About How It Works End */}

      {/*About Key Benefits Start */}
      <section className="gap about-key-benefits">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6" >
              <div className="data">
                <figure>
                  <img className="w-100" src="/images/sections/masonry-work.webp" alt="Mason laying bricks at a construction site" />
                </figure>
              </div>
            </div>
            <div className="col-lg-6" >
              <div className="data">
                <h2>Key Benefits</h2>
                <ul>
                  <li>
                    <i className="fa-solid fa-check" />
                    <p>Experienced specialists for residential, commercial, and civil work</p>
                  </li>
                  <li>
                    <i className="fa-solid fa-check" />
                    <p>Clear project communication and coordination from start to finish</p>
                  </li>
                  <li>
                    <i className="fa-solid fa-check" />
                    <p>Licensed services delivered across Karachi</p>
                  </li>
                  <li>
                    <i className="fa-solid fa-check" />
                    <p>Over two decades of local construction and engineering experience</p>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/*About Key Benefits End */}

      <RenovationSection />
      
    </Layouts>
  );
};
export default About;
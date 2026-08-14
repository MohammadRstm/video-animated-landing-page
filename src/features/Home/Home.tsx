import "./Home.css";
import ScenicVideoTemplate from "./components/ScenicVideoTemplate/ScenicVideoTemplate";
// import ScenicVideoTemplate from "./components/ScenicVideoTemplate/ScenicVideoTemplate";
import ScrollControlledVideo from "./components/ScrollControlledVideo/ScrollControlledVideo";

const Home = () => {
    return (
        <main className="home">
             {/* <ScenicVideoTemplate />  */}
            <ScrollControlledVideo
                src="/landing.mp4"
                reversedSrc="/landing_reverse.mp4"
            />
            <section className="intro">
                <div className="intro__label">
                    ARCHITECTURE / ENGINEERING
                </div>

                <div className="intro__content">
                    <h2>
                        We shape spaces
                        <br />
                        with purpose.
                    </h2>

                    <p>
                        We are an architecture and engineering studio focused
                        on creating spaces that balance function, material,
                        structure, and the way people experience them.
                    </p>
                </div>
            </section>

            {/* ========================================
                PROJECT — RESIDENTIAL
            ======================================== */}

            <section className="project">
                <div className="project__image">
                    <img
                        src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1800&q=85"
                        alt="Modern residential architecture"
                    />
                </div>

                <div className="project__content">
                    <span className="project__number">01 / 04</span>

                    <span className="project__type">
                        RESIDENTIAL
                    </span>

                    <h2>
                        House
                        <br />
                        Between
                        <br />
                        Gardens
                    </h2>

                    <p>
                        A private residence designed around light, landscape,
                        and a continuous relationship between interior and
                        exterior spaces.
                    </p>

                    <div className="project__meta">
                        <span>Beirut, Lebanon</span>
                        <span>2025</span>
                    </div>
                </div>
            </section>

            {/* ========================================
                STATS
            ======================================== */}

            <section className="stats">
                <div className="stats__header">
                    <span>AT A GLANCE</span>
                    <p>
                        Designing with clarity, precision,
                        and a long-term perspective.
                    </p>
                </div>

                <div className="stats__grid">
                    <div className="stat">
                        <strong>18</strong>
                        <span>Years of experience</span>
                    </div>

                    <div className="stat">
                        <strong>74</strong>
                        <span>Projects completed</span>
                    </div>

                    <div className="stat">
                        <strong>12</strong>
                        <span>Countries reached</span>
                    </div>

                    <div className="stat">
                        <strong>31k</strong>
                        <span>m² designed</span>
                    </div>
                </div>
            </section>

            {/* ========================================
                PROJECT — COMMERCIAL
            ======================================== */}

            <section className="project project--reverse">
                <div className="project__image">
                    <img
                        src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1800&q=85"
                        alt="Contemporary commercial building"
                    />
                </div>

                <div className="project__content">
                    <span className="project__number">02 / 04</span>

                    <span className="project__type">
                        COMMERCIAL
                    </span>

                    <h2>
                        The
                        <br />
                        Courtyard
                    </h2>

                    <p>
                        A contemporary workplace organized around a central
                        courtyard, bringing natural light and shared space
                        into the heart of the building.
                    </p>

                    <div className="project__meta">
                        <span>Dubai, UAE</span>
                        <span>2024</span>
                    </div>
                </div>
            </section>

            {/* ========================================
                PHILOSOPHY
            ======================================== */}

            <section className="statement">
                <div className="statement__label">
                    OUR APPROACH
                </div>

                <h2>
                    Architecture is not
                    <br />
                    decoration.
                </h2>

                <p>
                    It is the relationship between people, structure, light,
                    material, climate, and time. Every decision has a reason.
                </p>
            </section>

            {/* ========================================
                PROJECT — INTERIOR
            ======================================== */}

            <section className="project">
                <div className="project__image">
                    <img
                        src="https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1800&q=85"
                        alt="Minimal contemporary interior"
                    />
                </div>

                <div className="project__content">
                    <span className="project__number">03 / 04</span>

                    <span className="project__type">
                        INTERIOR
                    </span>

                    <h2>
                        Quiet
                        <br />
                        Materiality
                    </h2>

                    <p>
                        A restrained interior where natural materials, precise
                        proportions, and carefully controlled daylight create
                        a calm and timeless environment.
                    </p>

                    <div className="project__meta">
                        <span>Beirut, Lebanon</span>
                        <span>2024</span>
                    </div>
                </div>
            </section>

            {/* ========================================
                LARGE IMAGE
            ======================================== */}

            <section className="feature-image">
                <img
                    src="https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=2200&q=90"
                    alt="Modern architectural interior"
                />

                <div className="feature-image__caption">
                    <span>04 / 04</span>
                    <span>PRIVATE RESIDENCE — 2025</span>
                </div>
            </section>

            {/* ========================================
                SERVICES
            ======================================== */}

            <section className="services">
                <div className="services__intro">
                    <span>WHAT WE DO</span>

                    <h2>
                        From first sketch
                        <br />
                        to final detail.
                    </h2>
                </div>

                <div className="services__list">
                    <div className="service">
                        <span>01</span>
                        <h3>Architecture</h3>
                        <p>
                            Concept development, planning, design,
                            documentation, and project delivery.
                        </p>
                    </div>

                    <div className="service">
                        <span>02</span>
                        <h3>Engineering</h3>
                        <p>
                            Structural and technical solutions integrated
                            seamlessly into the architectural vision.
                        </p>
                    </div>

                    <div className="service">
                        <span>03</span>
                        <h3>Interior Design</h3>
                        <p>
                            Material, lighting, furniture, and spatial
                            details designed as one coherent language.
                        </p>
                    </div>

                    <div className="service">
                        <span>04</span>
                        <h3>Project Management</h3>
                        <p>
                            Coordinating people, budgets, timelines, and
                            construction from concept to completion.
                        </p>
                    </div>
                </div>
            </section>

            {/* ========================================
                CONTACT
            ======================================== */}

            <section className="contact">
                <div className="contact__label">
                    START A PROJECT
                </div>

                <h2>
                    Let's build
                    <br />
                    something meaningful.
                </h2>

                <a
                    href="mailto:studio@atelierform.com"
                    className="contact__email"
                >
                    studio@atelierform.com
                </a>

                <div className="contact__details">
                    <div>
                        <span>STUDIO</span>
                        <p>
                            24 Cedar Avenue
                            <br />
                            Beirut, Lebanon
                        </p>
                    </div>

                    <div>
                        <span>PHONE</span>
                        <p>+961 1 555 742</p>
                    </div>

                    <div>
                        <span>EMAIL</span>
                        <p>studio@atelierform.com</p>
                    </div>
                </div>
            </section>

            {/* ========================================
                FOOTER
            ======================================== */}

            <footer className="footer">
                <span>ATELIER FORM</span>
                <span>ARCHITECTURE / ENGINEERING</span>
                <span>© 2026</span>
            </footer>
        </main>
    );
};

export default Home;
(() => {
    const form = document.getElementById('cvForm');
    const preview = document.getElementById('cvPreview');
    const saveStatus = document.getElementById('cvSaveStatus');
    const storageKey = 'nadya-portfolio-cv-v1';
    const templateClasses = ['cv-template-classic', 'cv-template-lavender', 'cv-template-blue'];
    let saveTimer;

    const navbar = document.querySelector('.navbar');
    const nav = document.getElementById('primaryNav');
    const menuToggle = document.getElementById('mobileMenuToggle');
    const navLinks = nav ? Array.from(nav.querySelectorAll('a[href^="#"]')) : [];
    const themeToggle = document.getElementById('themeToggle');
    const root = document.documentElement;
    const portfolioIntro = document.getElementById('portfolioIntro');
    const homeSection = document.getElementById('home');
    const introStorageKey = 'nadya-portfolio-intro-seen';
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let introLeaving = false;
    let introSeenThisPage = false;

    const hasSeenIntro = () => {
        if (introSeenThisPage) return true;
        try {
            return sessionStorage.getItem(introStorageKey) === 'true';
        } catch (error) {
            console.error('Tidak dapat membaca status animasi pembuka pada sesi ini.', error);
            return false;
        }
    };

    const markIntroSeen = () => {
        introSeenThisPage = true;
        try {
            sessionStorage.setItem(introStorageKey, 'true');
        } catch (error) {
            console.error('Tidak dapat menyimpan status animasi pembuka pada sesi ini.', error);
        }
    };

    const showPortfolioIntro = () => {
        if (!portfolioIntro || !homeSection || hasSeenIntro()) return;
        portfolioIntro.setAttribute('aria-hidden', 'false');
        portfolioIntro.setAttribute('tabindex', '0');
        portfolioIntro.classList.add('is-visible');
        document.body.classList.add('intro-is-playing');
        portfolioIntro.focus({ preventScroll: true });
    };

    const enterPortfolio = () => {
        if (!portfolioIntro || !homeSection || introLeaving || hasSeenIntro()) return;
        introLeaving = true;
        markIntroSeen();
        const introAtmosphere = portfolioIntro.querySelector('.intro-atmosphere');
        if (introAtmosphere) introAtmosphere.style.removeProperty('transform');
        portfolioIntro.classList.add('is-entering');
        const interactionDuration = reduceMotion ? 50 : 140;
        const transitionDuration = reduceMotion ? 150 : 650;
        window.setTimeout(() => {
            portfolioIntro.classList.add('is-leaving');
            window.setTimeout(() => {
                portfolioIntro.classList.remove('is-visible', 'is-leaving', 'is-entering');
                portfolioIntro.setAttribute('aria-hidden', 'true');
                portfolioIntro.setAttribute('tabindex', '-1');
                document.body.classList.remove('intro-is-playing');
                if (window.location.hash !== '#home') history.pushState(null, '', '#home');
                homeSection.classList.add('portfolio-cinematic-enter');
                homeSection.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
                const homeHeading = document.getElementById('home-title');
                if (homeHeading) {
                    homeHeading.setAttribute('tabindex', '-1');
                    homeHeading.focus({ preventScroll: true });
                }
                window.setTimeout(() => homeSection.classList.remove('portfolio-cinematic-enter'), 900);
            }, transitionDuration);
        }, interactionDuration);
    };

    if (portfolioIntro) portfolioIntro.addEventListener('click', enterPortfolio);
    if (portfolioIntro && !hasSeenIntro()) showPortfolioIntro();

    if (portfolioIntro && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion) {
        const introAtmosphere = portfolioIntro.querySelector('.intro-atmosphere');
        portfolioIntro.addEventListener('pointermove', event => {
            if (!portfolioIntro.classList.contains('is-visible') || event.pointerType !== 'mouse') return;
            const x = event.clientX / window.innerWidth - 0.5;
            const y = event.clientY / window.innerHeight - 0.5;
            introAtmosphere.style.transform = `translate3d(${(-x * 18).toFixed(1)}px, ${(-y * 14).toFixed(1)}px, 0)`;
        });
        portfolioIntro.addEventListener('pointerleave', () => {
            introAtmosphere.style.removeProperty('transform');
        });
    }

    const setActiveNav = id => {
        navLinks.forEach(link => {
            const isActive = link.hash === `#${id}`;
            link.classList.toggle('active', isActive);
            if (isActive) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
    };

    const closeMobileNav = returnFocus => {
        if (!nav || !menuToggle) return;
        nav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Buka navigasi');
        if (returnFocus) menuToggle.focus();
    };

    if (navbar) {
        const updateNavbarScrollState = () => {
            navbar.classList.toggle('is-scrolled', window.scrollY > 16);
        };
        updateNavbarScrollState();
        window.addEventListener('scroll', updateNavbarScrollState, { passive: true });
    }

    if (nav && menuToggle) {
        menuToggle.addEventListener('click', () => {
            const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
            nav.classList.toggle('is-open', !isOpen);
            menuToggle.setAttribute('aria-expanded', String(!isOpen));
            menuToggle.setAttribute('aria-label', isOpen ? 'Buka navigasi' : 'Tutup navigasi');
        });

        navLinks.forEach(link => link.addEventListener('click', () => {
            setActiveNav(link.hash.slice(1));
            closeMobileNav(false);
        }));
        window.addEventListener('hashchange', () => {
            const targetId = window.location.hash.slice(1);
            if (targetId) setActiveNav(targetId);
        });
        if (window.location.hash) setActiveNav(window.location.hash.slice(1));
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
                closeMobileNav(true);
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 650) closeMobileNav(false);
        }, { passive: true });

        const navTargets = navLinks
            .map(link => document.getElementById(link.hash.slice(1)))
            .filter(Boolean);
        if ('IntersectionObserver' in window) {
            const navObserver = new IntersectionObserver(entries => {
                const visibleTargets = entries
                    .filter(entry => entry.isIntersecting)
                    .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
                if (visibleTargets.length) setActiveNav(visibleTargets[visibleTargets.length - 1].target.id);
            }, { rootMargin: '-28% 0px -62% 0px', threshold: 0 });
            navTargets.forEach(target => navObserver.observe(target));
        }
    }

    if (themeToggle) {
        const setTheme = theme => {
            const isDark = theme === 'dark';
            root.dataset.theme = isDark ? 'dark' : 'light';
            themeToggle.textContent = isDark ? '☾' : '☼';
            themeToggle.setAttribute('aria-pressed', String(isDark));
            themeToggle.setAttribute('aria-label', isDark ? 'Aktifkan tema terang' : 'Aktifkan tema gelap');
        };

        try {
            setTheme(localStorage.getItem('nadya-portfolio-theme') || 'light');
        } catch (error) {
            console.error('Tidak dapat memulihkan tema warna tersimpan.', error);
            setTheme('light');
        }

        themeToggle.addEventListener('click', () => {
            const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
            setTheme(nextTheme);
            try {
                localStorage.setItem('nadya-portfolio-theme', nextTheme);
            } catch (error) {
                console.error('Tidak dapat menyimpan tema warna yang dipilih.', error);
            }
        });
    }

    const heroVisual = document.querySelector('.hero-visual');
    const canParallax = window.matchMedia &&
        window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (heroVisual && canParallax) {
        const shapes = Array.from(heroVisual.querySelectorAll('.shape'));
        let parallaxFrame = 0;
        heroVisual.addEventListener('pointermove', event => {
            if (event.pointerType !== 'mouse') return;
            window.cancelAnimationFrame(parallaxFrame);
            parallaxFrame = window.requestAnimationFrame(() => {
                const bounds = heroVisual.getBoundingClientRect();
                const x = (event.clientX - bounds.left) / bounds.width - 0.5;
                const y = (event.clientY - bounds.top) / bounds.height - 0.5;
                shapes.forEach((shape, index) => {
                    const depth = (index + 1) * 3;
                    shape.style.setProperty('--parallax-x', `${(-x * depth).toFixed(1)}px`);
                    shape.style.setProperty('--parallax-y', `${(-y * depth).toFixed(1)}px`);
                });
            });
        });
        heroVisual.addEventListener('pointerleave', () => {
            window.cancelAnimationFrame(parallaxFrame);
            shapes.forEach(shape => {
                shape.style.removeProperty('--parallax-x');
                shape.style.removeProperty('--parallax-y');
            });
        });
    }

    if (!form || !preview || !saveStatus) return;

    const defaultExperiences = [
        {
            role: 'Konten Kreator & Affiliate Marketing (Freelance)',
            organization: 'Program Afiliasi TikTok dan Shopee',
            period: 'Maret 2023–2025',
            details: [
                'Melaksanakan riset ide konten, menyusun perencanaan konten (content plan), mengembangkan naskah (scriptwriting), serta merancang konsep kreatif untuk meningkatkan keterlibatan audiens (audience engagement).',
                'Memproduksi konten digital berdasarkan tren, wawasan audiens (audience insights), dan strategi pemasaran media sosial.',
                'Melakukan pemantauan serta analisis terhadap performa konten sebagai dasar evaluasi dan pengembangan strategi publikasi.',
                'Menjalin kolaborasi dengan penjual serta berbagai merek lokal maupun nasional dalam mendukung kegiatan promosi produk.',
                'Memastikan setiap materi promosi disusun sesuai dengan ketentuan platform dan standar komunitas yang berlaku.'
            ]
        },
        {
            role: 'Guru Tahfidz',
            organization: 'Rumah Tahfidz',
            period: '',
            details: [
                'Melaksanakan kegiatan pembelajaran dan pendampingan santri melalui pendekatan edukatif serta metode pengajaran yang terarah.',
                'Berpartisipasi aktif dalam berbagai pelatihan guru serta kegiatan pengembangan kompetensi yang diselenggarakan oleh lembaga.',
                'Berkontribusi dalam meningkatkan kompetensi santri melalui kegiatan pembelajaran dan pelatihan, dengan capaian peningkatan sebesar 30% dalam satu semester.',
                'Memberikan pelayanan dan pendampingan kepada santri maupun wali santri dengan mengedepankan komunikasi yang santun, responsif, dan profesional.'
            ]
        }
    ];

    const defaultSkills = [
        'Perencanaan konten dan pengembangan konsep kreatif.',
        'Produksi dan penyuntingan konten digital dengan CapCut dan Canva.',
        'Pemasaran afiliasi TikTok dan Shopee.',
        'Komunikasi profesional dan interpersonal.',
        'Berpikir kreatif dan inovatif berdasarkan tren serta kebutuhan audiens.',
        'Pendampingan pendidikan sebagai Guru Tahfidz.'
    ];

    const experienceList = document.getElementById('experienceList');
    const skillList = document.getElementById('skillList');

    const addExperienceItem = (item = {}) => {
        if (!experienceList) return;
        const card = document.createElement('div');
        card.className = 'cv-repeat-item cv-experience-item';
        card.innerHTML = `
            <div class="cv-fields">
                <label class="cv-field cv-field-wide"><span>Jabatan</span><input name="experienceRole" value="${String(item.role || '').replace(/"/g, '&quot;')}"></label>
                <label class="cv-field"><span>Perusahaan atau lembaga</span><input name="experienceOrganization" value="${String(item.organization || '').replace(/"/g, '&quot;')}"></label>
                <label class="cv-field"><span>Periode</span><input name="experiencePeriod" value="${String(item.period || '').replace(/"/g, '&quot;')}"></label>
                <label class="cv-field cv-field-wide"><span>Tanggung jawab dan pencapaian <small>(satu butir per baris)</small></span><textarea name="experienceDetails" rows="5">${(item.details || []).join('\n')}</textarea></label>
            </div>
            <button class="cv-remove-button" type="button" aria-label="Hapus pengalaman">Hapus</button>`;
        card.querySelector('.cv-remove-button').addEventListener('click', () => {
            card.remove();
            renderAndSave();
        });
        card.querySelectorAll('input, textarea').forEach(input => input.addEventListener('input', renderAndSave));
        experienceList.appendChild(card);
    };

    const addSkillItem = (value = '') => {
        if (!skillList) return;
        const row = document.createElement('div');
        row.className = 'cv-repeat-item cv-skill-item';
        row.innerHTML = `<input name="skill" aria-label="Keterampilan" value="${String(value).replace(/"/g, '&quot;')}"><button class="cv-remove-button" type="button" aria-label="Hapus keterampilan">Hapus</button>`;
        row.querySelector('input').addEventListener('input', renderAndSave);
        row.querySelector('button').addEventListener('click', () => {
            row.remove();
            renderAndSave();
        });
        skillList.appendChild(row);
    };

    const readExperiences = () => Array.from(experienceList ? experienceList.querySelectorAll('.cv-experience-item') : []).map(card => ({
        role: card.querySelector('[name="experienceRole"]').value.trim(),
        organization: card.querySelector('[name="experienceOrganization"]').value.trim(),
        period: card.querySelector('[name="experiencePeriod"]').value.trim(),
        details: card.querySelector('[name="experienceDetails"]').value.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
    })).filter(item => item.role || item.organization || item.period || item.details.length);

    const readSkills = () => Array.from(skillList ? skillList.querySelectorAll('[name="skill"]') : [])
        .map(input => input.value.trim())
        .filter(Boolean);

    const readForm = () => {
        const values = new FormData(form);
        return {
            name: values.get('name') || '',
            title: values.get('title') || '',
            email: values.get('email') || '',
            phone: values.get('phone') || '',
            location: values.get('location') || '',
            website: values.get('website') || '',
            summary: values.get('summary') || '',
            education: values.get('education') || '',
            experiences: readExperiences(),
            skills: readSkills(),
            certificates: values.get('certificates') || '',
            competencies: values.get('competencies') || '',
            languages: values.get('languages') || '',
            template: values.get('template') || 'classic',
            photo: ''
        };
    };

    const appendText = (parent, tag, className, text) => {
        const element = document.createElement(tag);
        if (className) element.className = className;
        element.textContent = text;
        parent.appendChild(element);
        return element;
    };

    const addResumeSection = (container, title, content, options = {}) => {
        const lines = String(content || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
        if (!lines.length) return;

        const section = document.createElement('section');
        section.className = 'resume-section';
        appendText(section, 'h2', '', title);
        if (options.skills) {
            const list = document.createElement('ul');
            list.className = 'resume-skills';
            String(content).split(/[,\n]/).map(skill => skill.trim()).filter(Boolean).forEach(skill => {
                appendText(list, 'li', '', skill);
            });
            section.appendChild(list);
        } else {
            lines.forEach(line => appendText(section, 'p', 'resume-entry', line));
        }
        container.appendChild(section);
    };

    const renderPreview = data => {
        preview.replaceChildren();
        preview.classList.remove(...templateClasses);
        preview.classList.add(`cv-template-${templateClasses.some(name => name === `cv-template-${data.template}`) ? data.template : 'classic'}`);

        const pageOne = document.createElement('div');
        pageOne.className = 'cv-page cv-page-one';
        const pageTwo = document.createElement('div');
        pageTwo.className = 'cv-page cv-page-two';

        const header = document.createElement('header');
        header.className = 'resume-header';
        const heading = document.createElement('div');
        heading.className = 'resume-heading';
        appendText(heading, 'h1', '', data.name || 'Nama Anda');
        if (data.title) appendText(heading, 'p', 'resume-title', data.title);

        const contacts = [data.email, data.phone, data.location, data.website].filter(Boolean);
        if (contacts.length) appendText(heading, 'p', 'resume-contact', contacts.join('  ·  '));
        header.appendChild(heading);

        if (data.photo) {
            const image = document.createElement('img');
            image.className = 'resume-photo';
            image.src = data.photo;
            image.alt = `Foto profil ${data.name || 'pelamar'}`;
            header.appendChild(image);
        }
        pageOne.appendChild(header);

        if (data.summary) {
            const profileSection = document.createElement('section');
            profileSection.className = 'resume-section resume-profile';
            appendText(profileSection, 'h2', '', 'Profil Profesional');
            appendText(profileSection, 'p', 'resume-entry', data.summary);
            pageOne.appendChild(profileSection);
        }

        if (data.experiences && data.experiences.length) {
            const splitAt = data.experiences.length > 1 ? 1 : 1;
            const section = document.createElement('section');
            section.className = 'resume-section';
            appendText(section, 'h2', '', 'Pengalaman Kerja');
            data.experiences.slice(0, splitAt).forEach(item => {
                const entry = document.createElement('div');
                entry.className = 'resume-experience-entry';
                if (item.role) appendText(entry, 'h3', 'resume-role', item.role);
                const meta = [item.organization, item.period].filter(Boolean).join(' | ');
                if (meta) appendText(entry, 'p', 'resume-meta', meta);
                if (item.details && item.details.length) {
                    const list = document.createElement('ul');
                    list.className = 'resume-bullets';
                    item.details.forEach(detail => appendText(list, 'li', '', detail));
                    entry.appendChild(list);
                }
                section.appendChild(entry);
            });
            pageOne.appendChild(section);
        }

        const remainingExperiences = (data.experiences || []).slice(data.experiences && data.experiences.length > 1 ? 1 : (data.experiences ? data.experiences.length : 0));
        if (remainingExperiences.length) {
            const section = document.createElement('section');
            section.className = 'resume-section resume-continuation';
            appendText(section, 'h2', '', 'Pengalaman Kerja');
            remainingExperiences.forEach(item => {
                const entry = document.createElement('div');
                entry.className = 'resume-experience-entry';
                if (item.role) appendText(entry, 'h3', 'resume-role', item.role);
                const meta = [item.organization, item.period].filter(Boolean).join(' | ');
                if (meta) appendText(entry, 'p', 'resume-meta', meta);
                if (item.details && item.details.length) {
                    const list = document.createElement('ul');
                    list.className = 'resume-bullets';
                    item.details.forEach(detail => appendText(list, 'li', '', detail));
                    entry.appendChild(list);
                }
                section.appendChild(entry);
            });
            pageTwo.appendChild(section);
        }

        addResumeSection(pageTwo, 'Pendidikan', data.education);
        addResumeSection(pageTwo, 'Sertifikasi', data.certificates);
        if (data.skills && data.skills.length) {
            const section = document.createElement('section');
            section.className = 'resume-section';
            appendText(section, 'h2', '', 'Keterampilan');
            const list = document.createElement('ul');
            list.className = 'resume-skills';
            data.skills.forEach(skill => appendText(list, 'li', '', skill));
            section.appendChild(list);
            pageTwo.appendChild(section);
        }
        addResumeSection(pageTwo, 'Kompetensi dan Keahlian', data.competencies);
        addResumeSection(pageTwo, 'Kemampuan Bahasa', data.languages);

        preview.appendChild(pageOne);
        preview.appendChild(pageTwo);

        [pageOne, pageTwo].forEach(page => {
            if (page.scrollHeight > page.clientHeight * 1.01) page.classList.add('cv-density-compact');
            if (page.scrollHeight > page.clientHeight * 1.12) page.classList.add('cv-density-dense');
        });
    };

    const setSaveStatus = (message, isError = false, isLoading = false) => {
        saveStatus.textContent = message;
        saveStatus.classList.toggle('is-error', isError);
        saveStatus.classList.toggle('is-loading', isLoading);
    };

    const persist = () => {
        clearTimeout(saveTimer);
        saveTimer = window.setTimeout(() => {
            const data = readForm();
            const photoInput = form.elements.photo;
            data.photo = photoInput.dataset.image || '';
            try {
                localStorage.setItem(storageKey, JSON.stringify(data));
                setSaveStatus('Tersimpan pada perangkat ini.');
            } catch (error) {
                console.error('Tidak dapat menyimpan CV pada penyimpanan lokal.', error);
                setSaveStatus('Tidak dapat menyimpan. Foto mungkin terlalu besar; coba gunakan foto yang lebih kecil.', true);
            }
        }, 180);
    };

    const renderAndSave = () => {
        const data = readForm();
        data.photo = form.elements.photo.dataset.image || '';
        renderPreview(data);
        persist();
    };

    const restoreSavedData = () => {
        try {
            const saved = localStorage.getItem(storageKey);
            if (!saved) return;
            const data = JSON.parse(saved);
            Object.keys(data).forEach(key => {
                if (key === 'photo' || key === 'template' || key === 'experiences' || key === 'skills' || !form.elements[key]) return;
                form.elements[key].value = data[key];
            });
            const selectedTemplate = form.querySelector(`input[name="template"][value="${data.template}"]`);
            if (selectedTemplate) selectedTemplate.checked = true;
            form.elements.photo.dataset.image = typeof data.photo === 'string' ? data.photo : '';

            const experiences = Array.isArray(data.experiences) ? data.experiences : null;
            if (experiences) {
                experienceList.replaceChildren();
                experiences.forEach(item => addExperienceItem(item));
            }
            const skills = Array.isArray(data.skills) ? data.skills : null;
            if (skills) {
                skillList.replaceChildren();
                skills.forEach(skill => addSkillItem(skill));
            }
        } catch (error) {
            console.error('Tidak dapat memulihkan CV tersimpan.', error);
            setSaveStatus('Data CV tersimpan tidak dapat dibaca. Anda dapat melanjutkan dengan CV baru.', true);
        }
    };

    const resizePhoto = file => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Foto yang dipilih tidak dapat dibaca.'));
        reader.onload = () => {
            const image = new Image();
            image.onerror = () => reject(new Error('File yang dipilih bukan gambar yang valid.'));
            image.onload = () => {
                const scale = Math.min(1, 900 / Math.max(image.naturalWidth, image.naturalHeight));
                const canvas = document.createElement('canvas');
                canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
                canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
                const context = canvas.getContext('2d');
                if (!context) {
                    reject(new Error('Pengolahan foto tidak tersedia pada browser ini.'));
                    return;
                }
                context.drawImage(image, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.82));
            };
            image.src = reader.result;
        };
        reader.readAsDataURL(file);
    });

    const escapeFileName = name => (name || 'my-cv')
        .normalize('NFKD')
        .replace(/[^\w -]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .toLowerCase() || 'my-cv';

    const downloadDocument = () => {
        if (!form.reportValidity()) return;
        const documentStyles = `
            * { box-sizing: border-box; }
            body { margin: 0; padding: 0; color: #292733; background: #fff; font: 9pt/1.42 Arial, Helvetica, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .cv-paper { display: block; width: 210mm; margin: 0 auto; background: #fff; }
            .cv-page { width: 210mm; height: 297mm; min-height: 297mm; margin: 0; padding: 11mm 12mm; overflow: hidden; background: #FAF8F4; page-break-after: always; break-after: page; }
            .cv-page-two { page-break-after: avoid; break-after: avoid-page; }
            .resume-header { display: flex; justify-content: space-between; gap: 20px; align-items: flex-start; margin: -11mm -12mm 5mm; padding: 8mm 12mm 7mm; border-bottom: 4px solid #F2C7AE; background: #514477; color: #fff; }
            .resume-heading { min-width: 0; }
            .resume-header h1 { margin: 0; font-size: 21pt; line-height: 1.15; letter-spacing: -.4px; color: #fff; }
            .resume-title { margin: 5px 0 0; color: #E7E0F5; font-size: 10.5pt; font-weight: 600; }
            .resume-contact { margin: 9px 0 0; color: #fff; font-size: 8pt; overflow-wrap: anywhere; }
            .resume-photo { width: 24mm; height: 29mm; object-fit: cover; border: 2px solid #F2C7AE; border-radius: 2px; }
            .resume-section { margin-top: 3.8mm; break-inside: avoid; overflow-wrap: anywhere; }
            .resume-section h2 { margin: 0 0 2mm; padding: 1.6mm 3mm; border-left: 4px solid #514477; background: #E7E0F5; color: #514477; font-size: 8.5pt; text-transform: uppercase; letter-spacing: 1px; }
            .resume-section p { margin: 1mm 0; white-space: pre-wrap; overflow-wrap: anywhere; }
            .resume-entry, .resume-bullets, .resume-meta, .resume-skills { font-size: 8.2pt; }
            .resume-role { margin: 0; font-size: 9pt; font-weight: 700; }
            .resume-meta { margin: 1px 0 4px; color: #777481; }
            .resume-bullets { margin: 1.5mm 0 2mm; padding-left: 18px; }
            .resume-bullets li { margin: 0.5mm 0; break-inside: avoid; }
            .resume-experience-entry { margin: 0 0 2mm; break-inside: avoid; }
            .resume-skills { display: flex; flex-wrap: wrap; gap: 1mm 4mm; margin: 2mm 0 0; padding-left: 18px; }
            .cv-template-lavender .resume-header { background: #675486; }
            .cv-template-lavender .resume-section h2 { border-left-color: #675486; color: #51416c; background: #E7E0F5; }
            .cv-template-blue .resume-header { background: #45677E; }
            .cv-template-blue .resume-section h2 { border-left-color: #45677E; color: #36556b; background: #E8F0F5; }
            @page { size: A4 portrait; margin: 0; }
            @media print { html, body { width: 210mm; margin: 0; padding: 0; } .cv-paper { width: 210mm; } }
        `;
        const standaloneDocument = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${(readForm().name || 'CV').replace(/[<>&"]/g, '')} - CV</title>
<style>${documentStyles}</style>
</head>
<body>${preview.outerHTML}</body>
</html>`;
        const blob = new Blob([standaloneDocument], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${escapeFileName(readForm().name)}-cv.html`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        setSaveStatus('File HTML CV telah dibuat. Gunakan Cetak / Simpan PDF untuk membuat salinan PDF.');
    };

    const initializeDefaults = () => {
        experienceList.replaceChildren();
        defaultExperiences.forEach(item => addExperienceItem(item));
        skillList.replaceChildren();
        defaultSkills.forEach(skill => addSkillItem(skill));
    };

    initializeDefaults();
    restoreSavedData();
    renderPreview({ ...readForm(), photo: form.elements.photo.dataset.image || '' });
    form.addEventListener('input', renderAndSave);
    form.addEventListener('change', renderAndSave);
    document.getElementById('addExperience').addEventListener('click', () => {
        addExperienceItem();
        renderAndSave();
    });
    document.getElementById('addSkill').addEventListener('click', () => {
        addSkillItem();
        renderAndSave();
    });
    form.elements.photo.addEventListener('change', async event => {
        const file = event.target.files && event.target.files[0];
        if (!file) return;
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
            event.target.value = '';
            setSaveStatus('Pilih gambar JPG, PNG, atau WebP.', true);
            return;
        }
        setSaveStatus('Menyiapkan foto Anda…', false, true);
        try {
            event.target.dataset.image = await resizePhoto(file);
            renderAndSave();
        } catch (error) {
            console.error('Tidak dapat memproses foto profil yang dipilih.', error);
            setSaveStatus(error.message, true);
        }
    });

    document.getElementById('downloadCV').addEventListener('click', downloadDocument);
    document.getElementById('printCV').addEventListener('click', () => {
        if (form.reportValidity()) window.print();
    });

    document.getElementById('clearCV').addEventListener('click', () => {
        if (!window.confirm('Hapus detail CV tersimpan dari browser ini?')) return;
        clearTimeout(saveTimer);
        try {
            localStorage.removeItem(storageKey);
        } catch (error) {
            console.error('Tidak dapat menghapus data CV tersimpan.', error);
            setSaveStatus('Tidak dapat menghapus data tersimpan. Periksa pengaturan penyimpanan browser ini.', true);
            return;
        }

        form.reset();
        form.elements.photo.value = '';
        delete form.elements.photo.dataset.image;
        initializeDefaults();
        renderPreview({ ...readForm(), photo: '' });
        setSaveStatus('Detail tersimpan telah dihapus. Profil awal Nadya ditampilkan kembali.');
    });

    const revealTargets = document.querySelectorAll(
        '[data-reveal], .cv-intro, .cv-editor, .cv-preview-panel'
    );
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });
        revealTargets.forEach(target => observer.observe(target));
    } else {
        revealTargets.forEach(target => target.classList.add('is-revealed'));
    }
})();

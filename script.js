
"use strict";

// Enable animations only when JavaScript has loaded.
document.documentElement.classList.add("js-enabled");


// ============================================
// 1. CURRENT YEAR
// ============================================

const yearElement = document.getElementById("currentYear");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}


// ============================================
// 2. SCROLL REVEAL ANIMATIONS
// ============================================

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.08,
      rootMargin: "0px 0px 30px 0px"
    }
  );

  revealElements.forEach(element => {
    revealObserver.observe(element);
  });
} else {
  revealElements.forEach(element => {
    element.classList.add("visible");
  });
}


// ============================================
// 3. BACK TO TOP
// ============================================

const backToTop = document.getElementById("backToTop");

if (backToTop) {
  window.addEventListener("scroll", () => {
    backToTop.classList.toggle("show", window.scrollY > 400);
  });

  backToTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });
}


// ============================================
// 4. MOBILE NAVIGATION
// ============================================

const navigation = document.getElementById("mainNavigation");

if (navigation && window.bootstrap) {
  const mobileLinks = navigation.querySelectorAll(
    "a.nav-link:not(.dropdown-toggle), a.dropdown-item, a.nav-contact"
  );

  mobileLinks.forEach(link => {
    link.addEventListener("click", () => {
      if (window.innerWidth < 1200) {
        const collapse =
          bootstrap.Collapse.getInstance(navigation);

        if (collapse) {
          collapse.hide();
        }
      }
    });
  });
}


// ============================================
// 5. KNOWLEDGE BANK SEARCH
// ============================================

const resourceSearch = document.getElementById("resourceSearch");
const resourceCards = document.querySelectorAll(".resource-card");
const resourceCount = document.getElementById("resourceCount");
const noResources = document.getElementById("noResources");

if (resourceSearch) {
  resourceSearch.addEventListener("input", () => {
    const query = resourceSearch.value.trim().toLowerCase();
    let visibleCount = 0;

    resourceCards.forEach(card => {
      const content = (
        card.innerText + " " + (card.dataset.search || "")
      ).toLowerCase();

      const matches = content.includes(query);

      card.hidden = !matches;

      if (matches) {
        visibleCount++;
      }
    });

    if (resourceCount) {
      resourceCount.textContent =
        `${visibleCount} resources`;
    }

    if (noResources) {
      noResources.hidden = visibleCount !== 0;
    }
  });
}


// ============================================
// 6. RUPEE FORMATTER
// ============================================

function formatINR(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}


// ============================================
// 7. SHOW CALCULATOR RESULT
// ============================================

function showResult(element, message) {
  if (!element) return;

  element.style.display = "block";
  element.textContent = message;
}


// ============================================
// 8. GST CALCULATOR
// ============================================

const gstButton = document.getElementById("gstCalculate");

if (gstButton) {
  gstButton.addEventListener("click", () => {
    const amount = Number(
      document.getElementById("gstAmount").value
    );

    const rate = Number(
      document.getElementById("gstRate").value
    );

    const amountType =
      document.getElementById("gstType").value;

    const result = document.getElementById("gstResult");

    if (
      !Number.isFinite(amount) ||
      !Number.isFinite(rate) ||
      amount <= 0 ||
      rate < 0
    ) {
      showResult(
        result,
        "Please enter a valid amount and GST rate."
      );
      return;
    }

    let taxableAmount;
    let gstAmount;
    let totalAmount;

    if (amountType === "exclusive") {
      // Amount entered is before GST.
      taxableAmount = amount;
      gstAmount = taxableAmount * rate / 100;
      totalAmount = taxableAmount + gstAmount;
    } else {
      // Amount entered already includes GST.
      totalAmount = amount;
      taxableAmount = amount / (1 + rate / 100);
      gstAmount = totalAmount - taxableAmount;
    }

    showResult(
      result,
      `Taxable amount: ${formatINR(taxableAmount)}\n` +
      `GST amount: ${formatINR(gstAmount)}\n` +
      `Total amount: ${formatINR(totalAmount)}`
    );
  });
}


// ============================================
// 9. LOAN EMI CALCULATOR
// ============================================

const emiButton = document.getElementById("emiCalculate");

if (emiButton) {
  emiButton.addEventListener("click", () => {
    const principal = Number(
      document.getElementById("loanPrincipal").value
    );

    const annualRate = Number(
      document.getElementById("loanRate").value
    );

    const months = Number(
      document.getElementById("loanMonths").value
    );

    const result = document.getElementById("emiResult");

    if (
      !Number.isFinite(principal) ||
      !Number.isFinite(annualRate) ||
      !Number.isFinite(months) ||
      principal <= 0 ||
      annualRate < 0 ||
      months <= 0 ||
      !Number.isInteger(months)
    ) {
      showResult(
        result,
        "Please enter a valid principal, interest rate and duration in whole months."
      );
      return;
    }

    const monthlyRate = annualRate / 1200;

    let emi;

    if (monthlyRate === 0) {
      // Zero-interest loan.
      emi = principal / months;
    } else {
      const factor = Math.pow(
        1 + monthlyRate,
        months
      );

      emi =
        principal *
        monthlyRate *
        factor /
        (factor - 1);
    }

    const totalPayment = emi * months;
    const totalInterest = totalPayment - principal;

    showResult(
      result,
      `Monthly EMI: ${formatINR(emi)}\n` +
      `Total interest: ${formatINR(totalInterest)}\n` +
      `Total payment: ${formatINR(totalPayment)}`
    );
  });
}


// ============================================
// 10. HIGHLIGHT ACTIVE NAVIGATION LINK
// ============================================

const pageSections = document.querySelectorAll(
  "main section[id]"
);

const pageNavLinks = document.querySelectorAll(
  ".navbar-nav .nav-link:not(.dropdown-toggle)"
);

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        const currentId = entry.target.id;

        pageNavLinks.forEach(link => {
          const isActive =
            link.getAttribute("href") === `#${currentId}`;

          link.classList.toggle("active", isActive);
        });
      });
    },
    {
      rootMargin: "-30% 0px -60% 0px"
    }
  );

  pageSections.forEach(section => {
    sectionObserver.observe(section);
  });
}

console.log("JVA website loaded successfully.");
